from sqlalchemy import Column, String, Integer, Boolean, ForeignKey, Text, Float, DateTime
from sqlalchemy.orm import relationship
from app.db.base_class import Base

class Lead(Base):
    __tablename__ = "leads"
    business_name = Column(String, index=True, nullable=False)
    source = Column(String) # Manual, CSV, Maps
    is_duplicate = Column(Boolean, default=False)
    lead_score = Column(Integer, default=0)
    status = Column(String, default="New") # New, Contacted, In Progress, Won, Lost
    
    contacts = relationship("Contact", back_populates="lead", cascade="all, delete-orphan")
    deals = relationship("Deal", back_populates="lead", cascade="all, delete-orphan")
    tasks = relationship("Task", back_populates="lead", cascade="all, delete-orphan")

class Contact(Base):
    __tablename__ = "contacts"
    lead_id = Column(ForeignKey("leads.id"), nullable=False)
    name = Column(String, nullable=False)
    position = Column(String)
    email = Column(String)
    phone = Column(String)
    whatsapp = Column(String)
    linkedin = Column(String)
    is_primary = Column(Boolean, default=False)
    
    lead = relationship("Lead", back_populates="contacts")

class Deal(Base):
    __tablename__ = "deals"
    lead_id = Column(ForeignKey("leads.id"), nullable=False)
    pipeline_stage = Column(String, default="Discovery")
    expected_revenue = Column(Float, default=0.0)
    confidence_percentage = Column(Float, default=0.0)
    expected_close = Column(DateTime)
    
    lead = relationship("Lead", back_populates="deals")

class Task(Base):
    __tablename__ = "tasks"
    lead_id = Column(ForeignKey("leads.id"), nullable=False)
    assigned_to = Column(ForeignKey("users.id"), nullable=True)
    title = Column(String, nullable=False)
    due_date = Column(DateTime)
    status = Column(String, default="Pending")
    
    lead = relationship("Lead", back_populates="tasks")
