from sqlalchemy import Column, String, Integer, Boolean, ForeignKey, Text, Float, DateTime, JSON
from sqlalchemy.orm import relationship
from app.db.base_class import Base

class Lead(Base):
    __tablename__ = "leads"
    business_name = Column(String, index=True, nullable=False)
    category = Column(String)
    address = Column(String)
    website = Column(String)
    reviews_count = Column(Integer, default=0)
    rating = Column(Float, default=0.0)
    
    source = Column(String) # Manual, CSV, Maps, Instagram, LinkedIn
    is_duplicate = Column(Boolean, default=False)
    
    # Analysis fields
    has_website = Column(Boolean, default=False)
    website_health_score = Column(Integer, default=0)
    opportunity_score = Column(Integer, default=0)
    lead_priority_score = Column(Integer, default=0)
    
    business_summary = Column(Text)
    strengths = Column(JSON)
    weaknesses = Column(JSON)
    missed_opportunities = Column(JSON)
    recommended_services = Column(JSON)
    generated_message = Column(Text)
    
    # DISCOVERED, ANALYZING, PENDING_APPROVAL, APPROVED, SENT, RESPONDED, WON
    status = Column(String, default="DISCOVERED") 
    
    contacts = relationship("Contact", back_populates="lead", cascade="all, delete-orphan")
    deals = relationship("Deal", back_populates="lead", cascade="all, delete-orphan")
    tasks = relationship("Task", back_populates="lead", cascade="all, delete-orphan")

class Contact(Base):
    __tablename__ = "contacts"
    lead_id = Column(ForeignKey("leads.id"), nullable=False)
    name = Column(String, nullable=True) # Sometimes we just find an email
    position = Column(String)
    email = Column(String)
    phone = Column(String)
    whatsapp = Column(String)
    instagram = Column(String)
    linkedin = Column(String)
    website_form = Column(String)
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
