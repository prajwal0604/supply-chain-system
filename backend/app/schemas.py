from pydantic import BaseModel, Field, EmailStr, ConfigDict  # Add EmailStr here
from typing import Optional, List
from datetime import datetime

# ... rest of your existing code
# Distributor Schemas
class DistributorBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    region: Optional[str] = Field(None, max_length=120)
    contact: Optional[str] = Field(None, max_length=120)

class DistributorCreate(DistributorBase):
    pass

class DistributorUpdate(DistributorBase):
    name: Optional[str] = Field(None, min_length=1, max_length=120)

class Distributor(DistributorBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)

# Retailer Schemas
class RetailerBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    distributor_id: int
    location: Optional[str] = Field(None, max_length=120)
    contact: Optional[str] = Field(None, max_length=120)

class RetailerCreate(RetailerBase):
    pass

class RetailerUpdate(RetailerBase):
    name: Optional[str] = Field(None, min_length=1, max_length=120)
    distributor_id: Optional[int] = None

class Retailer(RetailerBase):
    id: int
    distributor_name: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)

# Product Schemas
class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    unit: Optional[str] = "units"

class ProductCreate(ProductBase):
    pass

class Product(ProductBase):
    id: int
    created_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)

# Forecast Schemas
class ForecastBase(BaseModel):
    retailer_id: int
    product_id: int
    period: str = Field(..., pattern=r'^\d{4}-\d{2}$')  # Format: YYYY-MM
    quantity: float = Field(..., gt=0)

class ForecastCreate(ForecastBase):
    pass

class ForecastUpdate(BaseModel):
    product_id: int
    period: str = Field(..., pattern=r'^\d{4}-\d{2}$')
    quantity: float = Field(..., gt=0)

class Forecast(ForecastBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    product_name: Optional[str] = None
    retailer_name: Optional[str] = None
    
    model_config = ConfigDict(from_attributes=True)

# Report Schemas
class RetailerForecastReport(BaseModel):
    retailer_id: int
    retailer_name: str
    location: Optional[str]
    product_name: Optional[str]
    forecast_quantity: Optional[float] = 0

class DistributorReportItem(BaseModel):
    distributor_id: int
    distributor_name: str
    region: Optional[str]
    retailer_count: int
    total_forecast: float
    retailers: Optional[List[RetailerForecastReport]] = []

class DistributorReport(BaseModel):
    period: str
    total_forecast: float
    total_distributors: int
    distributors: List[DistributorReportItem]

class SummaryReport(BaseModel):
    period: str
    total_forecast: float
    distributor_count: int
    retailer_count: int
    distributors: List[DistributorReportItem]

# Add these to your existing schemas.py file

# User Schemas
class UserBase(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    role: str = Field(..., pattern='^(producer|distributor|retailer)$')

class UserCreate(UserBase):
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool
    distributor_id: Optional[int] = None
    retailer_id: Optional[int] = None
    created_at: Optional[datetime] = None
    last_login: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None
    user_id: Optional[int] = None