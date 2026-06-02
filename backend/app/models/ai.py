from sqlalchemy import Column, String, Boolean, Text, ForeignKey, Integer
from pgvector.sqlalchemy import Vector
from app.db.base_class import Base

class AIPrompt(Base):
    __tablename__ = "ai_prompts"
    name = Column(String, index=True, nullable=False)
    category = Column(String)
    prompt_template = Column(Text, nullable=False)
    version = Column(String, default="1.0")
    is_active = Column(Boolean, default=True)

class KnowledgeBase(Base):
    __tablename__ = "knowledge_base"
    document_type = Column(String) # Past Proposal, Portfolio, Guideline
    content = Column(Text, nullable=False)
    embedding = Column(Vector(1536)) # Assuming 1536 dimensions depending on embedding model

class AIUsageLog(Base):
    __tablename__ = "ai_usage_logs"
    prompt_id = Column(ForeignKey("ai_prompts.id"), nullable=True)
    lead_id = Column(ForeignKey("leads.id"), nullable=True)
    tokens_used = Column(Integer, default=0)
    execution_time_ms = Column(Integer, default=0)
