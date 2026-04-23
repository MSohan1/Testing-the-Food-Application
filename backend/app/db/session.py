from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from app.core.config import settings

# If DATABASE_URL is not set or empty, we will avoid crashing immediately to allow alembic or other tools to load
# We should replace "postgres://" with "postgresql+asyncpg://" for Neon or standard PG URLs
db_url = settings.DATABASE_URL
if db_url.startswith("postgres://"):
    db_url = db_url.replace("postgres://", "postgresql+asyncpg://", 1)
elif db_url.startswith("postgresql://"):
    db_url = db_url.replace("postgresql://", "postgresql+asyncpg://", 1)

if db_url:
    engine = create_async_engine(
        db_url,
        echo=False,
        pool_pre_ping=True,       # Verify connection health before use
        pool_recycle=300,          # Recycle connections after 5 minutes (Neon idle limit)
        pool_size=5,
        max_overflow=10,
    )
    AsyncSessionLocal = async_sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
else:
    engine = None
    AsyncSessionLocal = None
