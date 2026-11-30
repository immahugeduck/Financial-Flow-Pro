"""Exercise actual route bodies without a production DB or network."""
import ast
import unittest
from datetime import date
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock

class HTTPException(Exception):
    def __init__(self, status_code, detail):
        self.status_code = status_code
        super().__init__(detail)

class MutationTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.transactions = SimpleNamespace(find_one=AsyncMock(return_value={"id":"t"}), update_and_return=AsyncMock(return_value={"id":"t","direction":"income"}), delete_one=AsyncMock(return_value=SimpleNamespace(deleted_count=1)))
        self.accounts = SimpleNamespace(find_one=AsyncMock(return_value={"id":"a"}))
        ns = {"db":SimpleNamespace(transactions=self.transactions,accounts=self.accounts), "HTTPException":HTTPException,"parse_date_safe":date.fromisoformat,"now_iso":lambda:"now", "ManualTransactionCreate":object,"Any":object,"Depends":lambda x:None,"get_current_user":None}
        tree=ast.parse((Path(__file__).resolve().parents[1]/"server.py").read_text())
        names={"edit_manual_transaction","delete_manual_transaction"}
        nodes=[n for n in tree.body if isinstance(n,ast.AsyncFunctionDef) and n.name in names]
        for n in nodes: n.decorator_list=[]
        exec(compile(ast.Module(body=nodes,type_ignores=[]),"routes","exec"),ns)
        self.edit=ns["edit_manual_transaction"]; self.delete=ns["delete_manual_transaction"]
        self.payload=SimpleNamespace(provider="bank",account_id="a",amount=1200,direction="income",category="Service",description="Bathroom",transaction_date="2026-11-29")
        self.query={"id":"t","user_id":"owner","source":"manual"}
    async def test_edit_scoped(self):
        await self.edit("t",self.payload,{"id":"owner"})
        self.accounts.find_one.assert_awaited_once_with({"id":"a","user_id":"owner"})
        q,v=self.transactions.update_and_return.await_args.args
        self.assertEqual(q,self.query)
        self.assertEqual(v["direction"],"income")
        self.assertEqual(v["amount"],1200)
        self.assertNotIn("source",v)
    async def test_foreign_or_synced_not_found(self):
        self.transactions.find_one.return_value=None
        with self.assertRaises(HTTPException) as raised:
            await self.edit("t",self.payload,{"id":"owner"})
        self.assertEqual(raised.exception.status_code,404)
        self.transactions.update_and_return.assert_not_awaited()
    async def test_foreign_account_rejected(self):
        self.accounts.find_one.return_value=None
        with self.assertRaises(HTTPException) as raised:
            await self.edit("t",self.payload,{"id":"owner"})
        self.assertEqual(raised.exception.status_code,400)
        self.transactions.update_and_return.assert_not_awaited()
    async def test_delete_scoped(self):
        self.assertEqual(await self.delete("t",{"id":"owner"}),{"deleted":True})
        self.transactions.delete_one.assert_awaited_once_with(self.query)
    async def test_delete_missing(self):
        self.transactions.delete_one.return_value=SimpleNamespace(deleted_count=0)
        with self.assertRaises(HTTPException) as raised:
            await self.delete("t",{"id":"owner"})
        self.assertEqual(raised.exception.status_code,404)

if __name__=="__main__": unittest.main()
