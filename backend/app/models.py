from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class Distributor(Base):
    __tablename__ = "distributors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False, index=True)
    region = Column(String(120))
    contact = Column(String(120))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationship
    retailers = relationship("Retailer", back_populates="distributor", cascade="all, delete-orphan")

class Retailer(Base):
    __tablename__ = "retailers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False, index=True)
    distributor_id = Column(Integer, ForeignKey("distributors.id", ondelete="CASCADE"), nullable=False)
    location = Column(String(120))
    contact = Column(String(120))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    distributor = relationship("Distributor", back_populates="retailers")
    forecasts = relationship("Forecast", back_populates="retailer", cascade="all, delete-orphan")

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False, unique=True, index=True)
    unit = Column(String(20), default="units")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationship
    forecasts = relationship("Forecast", back_populates="product", cascade="all, delete-orphan")

class Forecast(Base):
    __tablename__ = "forecasts"

    id = Column(Integer, primary_key=True, index=True)
    retailer_id = Column(Integer, ForeignKey("retailers.id", ondelete="CASCADE"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    period = Column(String(20), nullable=False)  # Format: YYYY-MM
    quantity = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Unique constraint to prevent duplicate forecasts
    __table_args__ = (
        UniqueConstraint('retailer_id', 'product_id', 'period', name='unique_retailer_product_period'),
    )

    # Relationships
    retailer = relationship("Retailer", back_populates="forecasts")
    product = relationship("Product", back_populates="forecasts")

# ==========================================
# USER MODEL
# ==========================================
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), nullable=False, unique=True, index=True)
    email = Column(String(100), nullable=False, unique=True, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)  # 'producer', 'distributor', 'retailer'
    distributor_id = Column(Integer, ForeignKey("distributors.id", ondelete="SET NULL"))
    retailer_id = Column(Integer, ForeignKey("retailers.id", ondelete="SET NULL"))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_login = Column(DateTime(timezone=True))

    # Relationships
    distributor = relationship("Distributor", foreign_keys=[distributor_id])
    retailer = relationship("Retailer", foreign_keys=[retailer_id])