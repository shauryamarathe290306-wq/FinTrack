from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    UniqueConstraint,
    func,
)

from app.db.database import Base


class Budget(Base):
    __tablename__ = "budgets"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "category",
            "period_month",
            "period_year",
            name="uq_user_category_budget_period",
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    category = Column(String(50), nullable=False)

    amount = Column(Numeric(12, 2), nullable=False)

    period_month = Column(Integer, nullable=False)

    period_year = Column(Integer, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )