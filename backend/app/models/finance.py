from sqlalchemy import Column, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.db.base_class import Base
from datetime import datetime, timezone

class Project(Base):
    __tablename__ = "projects"
    deal_id = Column(ForeignKey("deals.id"), nullable=False)
    name = Column(String, nullable=False)
    status = Column(String, default="Onboarding")
    deadline = Column(DateTime)
    
    deal = relationship("Deal")

class Invoice(Base):
    __tablename__ = "invoices"
    project_id = Column(ForeignKey("projects.id"), nullable=True)
    minio_pdf_url = Column(String)
    amount = Column(Float, nullable=False)
    status = Column(String, default="Unpaid") # Unpaid, Paid, Overdue
    due_date = Column(DateTime)

class Payment(Base):
    __tablename__ = "payments"
    invoice_id = Column(ForeignKey("invoices.id"), nullable=False)
    stripe_transaction_id = Column(String, unique=True)
    amount = Column(Float, nullable=False)
    paid_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class Subscription(Base):
    __tablename__ = "subscriptions"
    lead_id = Column(ForeignKey("leads.id"), nullable=False)
    service_type = Column(String) # SEO, Hosting, Maintenance
    monthly_fee = Column(Float)
    status = Column(String, default="Active")
