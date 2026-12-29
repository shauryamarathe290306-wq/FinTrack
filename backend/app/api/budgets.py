
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_user
from app.models.budget import Budget
from app.models.user import User
from app.schemas.budget import (
    BudgetCreate,
    BudgetUpdate,
    BudgetResponse,
)


router = APIRouter(
    prefix="/budgets",
    tags=["Budgets"],
)


def handle_database_error(db: Session):
    db.rollback()
    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="A database error occurred. Please try again later.",
    )


# Create a new budget
@router.post(
    "/",
    response_model=BudgetResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_budget(
    budget_data: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    new_budget = Budget(
        category=budget_data.category.strip(),
        amount=budget_data.amount,
        period_month=budget_data.period_month,
        period_year=budget_data.period_year,
        user_id=current_user.id,
    )

    try:
        db.add(new_budget)
        db.commit()
        db.refresh(new_budget)

        return new_budget

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A budget for this category and month already exists.",
        )

    except SQLAlchemyError:
        handle_database_error(db)


# Get all budgets belonging to the logged-in user
@router.get(
    "/",
    response_model=list[BudgetResponse],
)
def read_budgets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        budgets = (
            db.query(Budget)
            .filter(Budget.user_id == current_user.id)
            .order_by(
                Budget.period_year.desc(),
                Budget.period_month.desc(),
            )
            .all()
        )

        return budgets

    except SQLAlchemyError:
        handle_database_error(db)


# Update an existing budget
@router.put(
    "/{budget_id}",
    response_model=BudgetResponse,
    status_code=status.HTTP_200_OK,
)
def update_budget(
    budget_id: int,
    budget_data: BudgetUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        budget = (
            db.query(Budget)
            .filter(
                Budget.id == budget_id,
                Budget.user_id == current_user.id,
            )
            .first()
        )

        if budget is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Budget not found.",
            )

        budget.category = budget_data.category.strip()
        budget.amount = budget_data.amount
        budget.period_month = budget_data.period_month
        budget.period_year = budget_data.period_year

        db.commit()
        db.refresh(budget)

        return budget

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A budget for this category and month already exists.",
        )

    except SQLAlchemyError:
        handle_database_error(db)


# Delete an existing budget
@router.delete(
    "/{budget_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_budget(
    budget_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        budget = (
            db.query(Budget)
            .filter(
                Budget.id == budget_id,
                Budget.user_id == current_user.id,
            )
            .first()
        )

        if budget is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Budget not found.",
            )

        db.delete(budget)
        db.commit()

        return None

    except SQLAlchemyError:
        handle_database_error(db)
