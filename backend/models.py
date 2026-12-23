from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Enum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base
import enum

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    tasks = relationship("Task", back_populates="owner")

class Priority(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"

class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(String, nullable=True)
    completed = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Новое поле: к какому пользователю относится задача
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True) # Пока nullable для старых задач
    
    # Новые поля
    priority = Column(Enum(Priority), default=Priority.medium, nullable=False)
    due_date = Column(DateTime(timezone=True), nullable=True)

    owner = relationship("User", back_populates="tasks")