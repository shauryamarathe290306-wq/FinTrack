
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class BudgetCreate(BaseModel):
    category: str = Field(min_length=1, max_length=50)
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    period_month: int = Field(ge=1, le=12)
    period_year: int = Field(ge=2020, le=2100)


class BudgetUpdate(BaseModel):
    category: str = Field(min_length=1, max_length=50)
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    period_month: int = Field(ge=1, le=12)
    period_year: int = Field(ge=2020, le=2100)


class BudgetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category: str
    amount: Decimal
    period_month: int
    period_year: int
    created_at: datetime
    user_id: int
