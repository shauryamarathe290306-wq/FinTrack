
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_user
from app.models.transaction import Transaction
from app.models.user import User
from app.schemas.transaction import (
    TransactionCreate,
    TransactionUpdate,
    TransactionResponse
)


router = APIRouter(
    prefix="/transactions",
    tags=["Transactions"]
)


def handle_database_error(db: Session):
    db.rollback()
    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="A database error occurred. Please try again later."
    )


# Create a new transaction
@router.post(
    "/",
    response_model=TransactionResponse,
    status_code=status.HTTP_201_CREATED
)
def create_transaction(
    transaction_data: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        new_transaction = Transaction(
            title=transaction_data.title,
            amount=transaction_data.amount,
            transaction_type=transaction_data.transaction_type,
            category=transaction_data.category,
            description=transaction_data.description,
            transaction_date=transaction_data.transaction_date,
            user_id=current_user.id
        )

        db.add(new_transaction)
        db.commit()
        db.refresh(new_transaction)

        return new_transaction

    except SQLAlchemyError:
        handle_database_error(db)


# Get all transactions belonging to the logged-in user
@router.get(
    "/",
    response_model=list[TransactionResponse]
)
def read_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        transactions = (
            db.query(Transaction)
            .filter(Transaction.user_id == current_user.id)
            .order_by(Transaction.transaction_date.desc())
            .all()
        )

        return transactions

    except SQLAlchemyError:
        handle_database_error(db)


# Update an existing transaction
@router.put(
    "/{transaction_id}",
    response_model=TransactionResponse,
    status_code=status.HTTP_200_OK
)
def update_transaction(
    transaction_id: int,
    transaction_data: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        transaction = (
            db.query(Transaction)
            .filter(
                Transaction.id == transaction_id,
                Transaction.user_id == current_user.id
            )
            .first()
        )

        if transaction is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Transaction not found"
            )

        transaction.title = transaction_data.title
        transaction.amount = transaction_data.amount
        transaction.transaction_type = transaction_data.transaction_type
        transaction.category = transaction_data.category
        transaction.description = transaction_data.description
        transaction.transaction_date = transaction_data.transaction_date

        db.commit()
        db.refresh(transaction)

        return transaction

    except SQLAlchemyError:
        handle_database_error(db)


# Delete an existing transaction
@router.delete(
    "/{transaction_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        transaction = (
            db.query(Transaction)
            .filter(
                Transaction.id == transaction_id,
                Transaction.user_id == current_user.id
            )
            .first()
        )

        if transaction is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Transaction not found"
            )

        db.delete(transaction)
        db.commit()

        return None

    except SQLAlchemyError:
        handle_database_error(db)
