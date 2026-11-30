
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import settings


engine = create_engine(
    settings.DATABASE_URL,
    # Hosted Postgres (like Neon) closes idle connections. Without this, the
    # pool can hand out a dead connection and the request fails with a 500.
    pool_pre_ping=True,   # test a connection before using it, reconnect if dead
    pool_recycle=300,     # replace connections older than 5 minutes
)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False
)


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
