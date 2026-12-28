
import os
import sys
from logging.config import fileConfig

from alembic import context

# Add the backend folder to Python's import path
BACKEND_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..")
)
sys.path.insert(0, BACKEND_DIR)

from app.db.database import Base, engine
from app.models.user import User
from app.models.transaction import Transaction
from app.models.budget import Budget

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Register SQLAlchemy models for migration detection
target_metadata = Base.metadata


def run_migrations_offline():
    context.configure(
        url=engine.url.render_as_string(hide_password=False),
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online():
    with engine.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
