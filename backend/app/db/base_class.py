from typing import Any
from sqlalchemy.orm import declarative_base, declared_attr
import uuid
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy import Column, DateTime
from datetime import datetime, timezone

class CustomBase:
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    
    # Generate __tablename__ automatically
    @declared_attr
    def __tablename__(cls) -> str:
        return cls.__name__.lower()

Base = declarative_base(cls=CustomBase)
