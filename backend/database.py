from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# 📦 SQLite database file
DATABASE_URL = "sqlite:///./fixmynation.db"

# ⚠️ IMPORTANT: SQLite needs this flag for FastAPI (multi-threading)
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=False  # set True if you want SQL logs
)

# 🧠 Session factory
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# 🏗️ Base class for models
Base = declarative_base()


# 🔌 Dependency (used in FastAPI routes)
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# 🚀 OPTIONAL: helper to initialize DB
def init_db():
    import models  # ensure models are imported
    Base.metadata.create_all(bind=engine)