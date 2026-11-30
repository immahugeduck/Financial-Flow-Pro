"""Narrow, parameterized PostgreSQL persistence for the existing API."""
import json
from decimal import Decimal
from pathlib import Path
from types import SimpleNamespace
import asyncpg

FIELDS = {
    "users": "id email full_name password_hash google_id created_at updated_at",
    "accounts": "id user_id provider account_name account_type current_balance source status external_account_id plaid_item_id last_synced_at created_at",
    "transactions": "id user_id provider account_id external_transaction_id amount direction category description transaction_date source created_at updated_at",
    "plaid_items": "id user_id item_id access_token institution_name created_at last_synced_at",
    "oauth_codes": "code user_id expires",
    "reports": "id user_id title content prompt filters summary ai_enabled created_at",
}
MONEY = {"amount", "current_balance"}
JSON = {"filters", "summary"}

def record(row):
    if row is None:
        return None
    return {k: float(v) if isinstance(v, Decimal) else v for k,v in row.items()}

class Database:
    def __init__(self, dsn):
        self.dsn = dsn
        self.pool = None
        for table in FIELDS:
            setattr(self, table, Collection(self, table))

    async def connect(self):
        async def init(conn):
            await conn.set_type_codec("jsonb", encoder=json.dumps, decoder=json.loads, schema="pg_catalog")
        self.pool = await asyncpg.create_pool(self.dsn, min_size=1, max_size=5, init=init, statement_cache_size=0)
        async with self.pool.acquire() as conn:
            async with conn.transaction():
                await conn.execute("SELECT pg_advisory_xact_lock(65023011)")
                await conn.execute((Path(__file__).parent / "migrations/001_initial.sql").read_text())
    async def close(self):
        if self.pool:
            await self.pool.close()
    async def ping(self):
        return await self.pool.fetchval("SELECT 1")

class Collection:
    def __init__(self, db, table):
        self.db, self.table = db, table
        self.fields = FIELDS[table].split()
    @property
    def pool(self):
        return self.db.pool
    def col(self, name):
        if name not in self.fields:
            raise ValueError(f"Unsupported {self.table} field: {name}")
        return '"' + name + '"'
    def value(self, key, value):
        return Decimal(str(value)) if key in MONEY and value is not None else value
    def where(self, query, args):
        clauses = []
        def param(value):
            args.append(value)
            return f"${len(args)}"
        for key, value in query.items():
            col = self.col(key)
            if isinstance(value, dict):
                for op, val in value.items():
                    if op == "$options":
                        continue
                    if op in {"$gt", "$gte", "$lte"}:
                        clauses.append(f"{col} { {'$gt':'>','$gte':'>=','$lte':'<='}[op]} {param(self.value(key,val))}")
                    elif op == "$in":
                        clauses.append(f"{col} = ANY({param(val)})")
                    elif op == "$regex":
                        # Caller supplies an escaped literal search.
                        import re
                        literal = re.sub(r"\\(.)", r"\1", val)
                        clauses.append(f"strpos(lower({col}), lower({param(literal)})) > 0")
                    else:
                        raise ValueError(f"Unsupported filter {op}")
            elif value is None:
                clauses.append(f"{col} IS NULL")
            else:
                clauses.append(f"{col} = {param(self.value(key,value))}")
        return " AND ".join(clauses) or "TRUE"
    def find(self, query, projection=None):
        return Cursor(self, query, projection)
    async def find_one(self, query, projection=None):
        rows = await self.find(query, projection).to_list(1)
        return rows[0] if rows else None
    async def insert_one(self, doc):
        cols = ", ".join(self.col(k) for k in doc)
        params = ", ".join(f"${i}" for i in range(1,len(doc)+1))
        await self.pool.execute(f"INSERT INTO {self.table} ({cols}) VALUES ({params})", *(self.value(k,v) for k,v in doc.items()))
    async def update_one(self, query, update, upsert=False):
        values = update.get("$set", {})
        if upsert:
            doc = {**query, **update.get("$setOnInsert", {}), **values}
            cols = ", ".join(self.col(k) for k in doc)
            params = ", ".join(f"${i}" for i in range(1,len(doc)+1))
            conflict = ", ".join(self.col(k) for k in query)
            assignments = ", ".join(f"{self.col(k)} = EXCLUDED.{self.col(k)}" for k in values)
            await self.pool.execute(f"INSERT INTO {self.table} ({cols}) VALUES ({params}) ON CONFLICT ({conflict}) DO UPDATE SET {assignments}", *(self.value(k,v) for k,v in doc.items()))
        else:
            args = [self.value(k,v) for k,v in values.items()]
            assignments = ", ".join(f"{self.col(k)} = ${i}" for i,k in enumerate(values,1))
            where = self.where(query,args)
            await self.pool.execute(f"UPDATE {self.table} SET {assignments} WHERE {where}", *args)
    async def update_and_return(self, query, values):
        args = [self.value(k, v) for k, v in values.items()]
        assignments = ", ".join(f"{self.col(k)} = ${i}" for i, k in enumerate(values, 1))
        where = self.where(query, args)
        return record(await self.pool.fetchrow(
            f"UPDATE {self.table} SET {assignments} WHERE {where} RETURNING *", *args
        ))
    async def count_documents(self, query):
        args = []
        where = self.where(query,args)
        return await self.pool.fetchval(f"SELECT count(*) FROM {self.table} WHERE {where}", *args)
    async def delete_many(self, query):
        args = []
        where = self.where(query,args)
        result = await self.pool.execute(f"DELETE FROM {self.table} WHERE {where}", *args)
        return SimpleNamespace(deleted_count=int(result.split()[-1]))
    async def delete_one(self, query):
        row = await self.find_one_and_delete(query)
        return SimpleNamespace(deleted_count=int(row is not None))
    async def find_one_and_delete(self, query):
        args = []
        where = self.where(query,args)
        return record(await self.pool.fetchrow(f"DELETE FROM {self.table} WHERE ctid = (SELECT ctid FROM {self.table} WHERE {where} LIMIT 1) RETURNING *", *args))

class Cursor:
    def __init__(self, collection, query, projection):
        self.c, self.query, self.projection = collection, query, projection or {}
        self.order, self.offset, self.maximum = "", 0, None
    def sort(self, key, direction):
        self.order = f" ORDER BY {self.c.col(key)} {'DESC' if direction < 0 else 'ASC'}"
        return self
    def skip(self, count):
        self.offset = max(0,int(count))
        return self
    def limit(self, count):
        self.maximum = max(0,int(count))
        return self
    async def to_list(self, length):
        args = []
        where = self.c.where(self.query,args)
        cols = [self.c.col(k) for k,v in self.projection.items() if v and k != "_id"]
        selection = ", ".join(cols) or "*"
        count = min(length, self.maximum) if self.maximum is not None else length
        args.extend([count,self.offset])
        rows = await self.c.pool.fetch(f"SELECT {selection} FROM {self.c.table} WHERE {where}{self.order} LIMIT ${len(args)-1} OFFSET ${len(args)}", *args)
        return [record(row) for row in rows]
