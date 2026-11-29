"""Pure aggregation regression tests, no network or MongoDB required."""
import ast
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from typing import Any
import unittest

tree = ast.parse((Path(__file__).resolve().parents[1] / "server.py").read_text())
names = {"money_sum", "summarize_transactions", "transactions_summary_window"}
namespace = {"Decimal": Decimal, "ROUND_HALF_UP": ROUND_HALF_UP, "Any": Any}
exec(compile(ast.Module(body=[n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name in names], type_ignores=[]), "financial_math", "exec"), namespace)

class FinancialMathTests(unittest.TestCase):
    def test_cents(self):
        self.assertEqual(namespace["money_sum"]([0.1, 0.2, 0.005]), 0.31)

    def test_income_not_spending(self):
        rows = [
            {"amount": 3200, "direction": "income", "category": "revenue"},
            {"amount": 14.99, "direction": "expense", "category": "software"},
            {"amount": 24.50, "direction": "expense", "category": "travel"},
        ]
        for name in ("summarize_transactions", "transactions_summary_window"):
            summary = namespace[name](rows)
            self.assertEqual(summary["income"], 3200)
            self.assertEqual(summary["expenses"], 39.49)
            self.assertEqual(summary["net"], 3160.51)
            self.assertNotIn("revenue", dict(summary["top_categories"]))

if __name__ == "__main__":
    unittest.main()
