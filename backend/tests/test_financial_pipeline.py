import unittest
from unittest.mock import patch

from fastapi import HTTPException

from services.ai_service import ExtractedTransaction, extract_transactions
from services.insight_service import generate_insights
from services.statement_validation import MAX_PDF_BYTES, validate_pdf_bytes


class FinancialPipelineTests(unittest.TestCase):
    def test_insights_use_exact_decimal_accumulation_and_expense_categories(self):
        insights = generate_insights([
            {"amount": "0.10", "transaction_type": "credit", "category": "Income", "description": "Salary"},
            {"amount": "0.20", "transaction_type": "credit", "category": "Income", "description": "Salary"},
            {"amount": "0.30", "transaction_type": "debit", "category": "Food", "description": "Lunch"},
            {"amount": "0.40", "transaction_type": "debit", "category": "Food", "description": "Dinner"},
        ])

        self.assertEqual(insights["total_income"], 0.3)
        self.assertEqual(insights["total_expense"], 0.7)
        self.assertEqual(insights["net_savings"], -0.4)
        self.assertEqual(insights["top_category"], "Food")
        self.assertEqual(insights["largest_expense"], 0.4)

    def test_credit_only_statement_uses_safe_spending_defaults(self):
        insights = generate_insights([
            {"amount": "100", "transaction_type": "credit", "category": "Income", "description": "Salary"},
        ])

        self.assertEqual(insights["top_category"], "Other")
        self.assertEqual(insights["largest_expense"], 0.0)

    def test_ai_transaction_requires_a_real_calendar_date(self):
        with self.assertRaises(Exception):
            ExtractedTransaction(
                transaction_date="2026-02-30",
                description="Invalid date",
                amount=1,
                transaction_type="debit",
            )

    def test_invalid_ai_payload_becomes_a_safe_502(self):
        with patch("services.ai_service.generate_content", return_value="not-json"):
            with self.assertRaises(HTTPException) as context:
                extract_transactions("statement text")

        self.assertEqual(context.exception.status_code, 502)

    def test_pdf_size_limit_is_enforced(self):
        with self.assertRaises(HTTPException) as context:
            validate_pdf_bytes(b"%PDF-" + b"x" * (MAX_PDF_BYTES - 4))

        self.assertEqual(context.exception.status_code, 413)


if __name__ == "__main__":
    unittest.main()
