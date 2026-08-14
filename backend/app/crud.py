from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from app import models, schemas
from typing import List, Optional

# Distributor CRUD
def get_distributor(db: Session, distributor_id: int):
    return db.query(models.Distributor).filter(models.Distributor.id == distributor_id).first()

def get_distributors(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Distributor).offset(skip).limit(limit).all()

def create_distributor(db: Session, distributor: schemas.DistributorCreate):
    db_distributor = models.Distributor(**distributor.model_dump())
    db.add(db_distributor)
    db.commit()
    db.refresh(db_distributor)
    return db_distributor

def delete_distributor(db: Session, distributor_id: int):
    distributor = get_distributor(db, distributor_id)
    if distributor:
        db.delete(distributor)
        db.commit()
        return True
    return False

# Retailer CRUD
def get_retailer(db: Session, retailer_id: int):
    return db.query(models.Retailer).filter(models.Retailer.id == retailer_id).first()

def get_retailers(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Retailer).offset(skip).limit(limit).all()

def get_retailers_by_distributor(db: Session, distributor_id: int):
    return db.query(models.Retailer).filter(models.Retailer.distributor_id == distributor_id).all()

def create_retailer(db: Session, retailer: schemas.RetailerCreate):
    db_retailer = models.Retailer(**retailer.model_dump())
    db.add(db_retailer)
    db.commit()
    db.refresh(db_retailer)
    return db_retailer

def delete_retailer(db: Session, retailer_id: int):
    retailer = get_retailer(db, retailer_id)
    if retailer:
        db.delete(retailer)
        db.commit()
        return True
    return False

# Product CRUD
def get_product(db: Session, product_id: int):
    return db.query(models.Product).filter(models.Product.id == product_id).first()

def get_products(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Product).offset(skip).limit(limit).all()

def create_product(db: Session, product: schemas.ProductCreate):
    db_product = models.Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

# Forecast CRUD
def get_forecast(db: Session, forecast_id: int):
    return db.query(models.Forecast).filter(models.Forecast.id == forecast_id).first()

def get_forecasts_by_retailer(db: Session, retailer_id: int):
    return db.query(models.Forecast).filter(models.Forecast.retailer_id == retailer_id).all()

def create_or_update_forecast(db: Session, forecast: schemas.ForecastCreate):
    # Check if forecast exists
    existing = db.query(models.Forecast).filter(
        models.Forecast.retailer_id == forecast.retailer_id,
        models.Forecast.product_id == forecast.product_id,
        models.Forecast.period == forecast.period
    ).first()
    
    if existing:
        # Update existing
        existing.quantity = forecast.quantity
        db.commit()
        db.refresh(existing)
        return existing
    else:
        # Create new
        db_forecast = models.Forecast(**forecast.model_dump())
        db.add(db_forecast)
        db.commit()
        db.refresh(db_forecast)
        return db_forecast

def update_retailer_forecast(db: Session, retailer_id: int, forecast_data: schemas.ForecastUpdate):
    # Check if forecast exists
    existing = db.query(models.Forecast).filter(
        models.Forecast.retailer_id == retailer_id,
        models.Forecast.product_id == forecast_data.product_id,
        models.Forecast.period == forecast_data.period
    ).first()
    
    if existing:
        # Update existing
        existing.quantity = forecast_data.quantity
        db.commit()
        db.refresh(existing)
        return existing
    else:
        # Create new
        new_forecast = models.Forecast(
            retailer_id=retailer_id,
            product_id=forecast_data.product_id,
            period=forecast_data.period,
            quantity=forecast_data.quantity
        )
        db.add(new_forecast)
        db.commit()
        db.refresh(new_forecast)
        return new_forecast

# Report Functions
def get_distributor_forecast_report(db: Session, period: str):
    """Get forecast report grouped by distributor"""
    
    # Get all distributors with their retailers and forecasts
    distributors = db.query(models.Distributor).all()
    
    report_items = []
    total_forecast = 0
    
    for distributor in distributors:
        retailers = db.query(models.Retailer).filter(
            models.Retailer.distributor_id == distributor.id
        ).all()
        
        retailer_forecasts = []
        distributor_total = 0
        
        for retailer in retailers:
            # Get forecasts for this retailer and period
            forecasts = db.query(models.Forecast).filter(
                models.Forecast.retailer_id == retailer.id,
                models.Forecast.period == period
            ).all()
            
            for forecast in forecasts:
                product = db.query(models.Product).filter(
                    models.Product.id == forecast.product_id
                ).first()
                
                retailer_forecasts.append({
                    "retailer_id": retailer.id,
                    "retailer_name": retailer.name,
                    "location": retailer.location,
                    "product_name": product.name if product else None,
                    "forecast_quantity": forecast.quantity
                })
                distributor_total += forecast.quantity
                total_forecast += forecast.quantity
        
        report_items.append({
            "distributor_id": distributor.id,
            "distributor_name": distributor.name,
            "region": distributor.region,
            "retailer_count": len(retailers),
            "total_forecast": distributor_total,
            "retailers": retailer_forecasts
        })
    
    return {
        "period": period,
        "total_forecast": total_forecast,
        "total_distributors": len(distributors),
        "distributors": report_items
    }