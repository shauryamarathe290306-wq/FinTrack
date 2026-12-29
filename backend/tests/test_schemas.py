
import pytest
from pydantic import ValidationError

from app.schemas.transaction import TransactionCreate
from app.schemas.budget import BudgetCreate
from app.schemas.user import UserCreate


def test_valid_transaction():
    transaction = TransactionCreate(
        title="Lunch",
        amount="250.00",
        transaction_type="expense",
        category="Food",
        transaction_date="2026-12-29",
    )

    assert transaction.title == "Lunch"
    assert transaction.amount == 250


def test_transaction_rejects_negative_amount():
    with pytest.raises(ValidationError):
        TransactionCreate(
            title="Lunch",
            amount="-100",
            transaction_type="expense",
            category="Food",
            transaction_date="2026-12-29",
        )


def test_transaction_rejects_invalid_type():
    with pytest.raises(ValidationError):
        TransactionCreate(
            title="Lunch",
            amount="100",
            transaction_type="transfer",
            category="Food",
            transaction_date="2026-12-29",
        )


def test_valid_budget():
    budget = BudgetCreate(
        category="Food",
        amount="5000",
        period_month=12,
        period_year=2026,
    )

    assert budget.period_month == 12


def test_budget_rejects_invalid_month():
    with pytest.raises(ValidationError):
        BudgetCreate(
            category="Food",
            amount="5000",
            period_month=13,
            period_year=2026,
        )


def test_user_rejects_short_password():
    with pytest.raises(ValidationError):
        UserCreate(
            username="testuser",
            email="test@example.com",
            password="123",
        )
