from sqlalchemy import Column, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.db.base_class import Base

class Team(Base):
    __tablename__ = "teams"
    name = Column(String, index=True)
    users = relationship("User", back_populates="team")

class User(Base):
    __tablename__ = "users"
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="User")
    mfa_enabled = Column(Boolean, default=False)
    mfa_secret = Column(String, nullable=True)
    
    team_id = Column(ForeignKey("teams.id"), nullable=True)
    team = relationship("Team", back_populates="users")
