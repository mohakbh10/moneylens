from decimal import Decimal, ROUND_HALF_UP

from pydantic import BaseModel, Field


class InsightData(BaseModel):
    total_income: float
    total_expense: float
    net_savings: float
    top_category: str = Field(min_length=1, max_length=100)
    largest_expense: float = Field(ge=0)
    largest_expense_description: str
    transaction_count: int = Field(ge=1)


def validate_insights(insights: dict) -> dict:
    return InsightData.model_validate(insights).model_dump()


def generate_insights(
    transactions
):

    total_income = Decimal("0")
    total_expense = Decimal("0")

    largest_expense = Decimal("0")
    largest_expense_description = ""

    category_totals = {}

    for txn in transactions:

        amount = Decimal(str(txn["amount"]))

        category = (
            txn["category"]
            or "Other"
        )

        if (
            txn["transaction_type"]
            == "credit"
        ):
            total_income += amount

        else:
            total_expense += amount

            if amount > largest_expense:

                largest_expense = amount

                largest_expense_description = (
                    txn["description"]
                )

            category_totals[category] = (
                category_totals.get(category, Decimal("0")) + amount
            )

    top_category = (
        max(category_totals, key=category_totals.get)
        if category_totals
        else "Other"
    )

    def as_money(value: Decimal) -> float:
        return float(value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))

    return {
        "total_income":
            as_money(total_income),

        "total_expense":
            as_money(total_expense),

        "net_savings":
            as_money(total_income - total_expense),

        "top_category":
            top_category,

        "largest_expense":
            as_money(largest_expense),

        "largest_expense_description":
            largest_expense_description,

        "transaction_count":
            len(transactions)
    }
