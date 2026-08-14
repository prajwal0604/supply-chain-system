from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app import crud, schemas
from app.database import get_db

router = APIRouter(prefix="/retailers", tags=["retailers"])

@router.get("/", response_model=List[schemas.Retailer])
def get_retailers(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all retailers with distributor names"""
    retailers = crud.get_retailers(db, skip=skip, limit=limit)
    
    # Add distributor name to each retailer
    for retailer in retailers:
        if retailer.distributor:
            retailer.distributor_name = retailer.distributor.name
    
    return retailers

@router.get("/{retailer_id}", response_model=schemas.Retailer)
def get_retailer(retailer_id: int, db: Session = Depends(get_db)):
    """Get a specific retailer by ID"""
    retailer = crud.get_retailer(db, retailer_id)
    if not retailer:
        raise HTTPException(status_code=404, detail="Retailer not found")
    
    if retailer.distributor:
        retailer.distributor_name = retailer.distributor.name
    
    return retailer

@router.post("/", response_model=schemas.Retailer, status_code=status.HTTP_201_CREATED)
def create_retailer(retailer: schemas.RetailerCreate, db: Session = Depends(get_db)):
    """Create a new retailer"""
    # Check if distributor exists
    distributor = crud.get_distributor(db, retailer.distributor_id)
    if not distributor:
        raise HTTPException(status_code=404, detail="Distributor not found")
    
    return crud.create_retailer(db, retailer)

@router.delete("/{retailer_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_retailer(retailer_id: int, db: Session = Depends(get_db)):
    """Delete a retailer"""
    success = crud.delete_retailer(db, retailer_id)
    if not success:
        raise HTTPException(status_code=404, detail="Retailer not found")
    return None

@router.put("/{retailer_id}/forecast", response_model=schemas.Forecast)
def update_retailer_forecast(
    retailer_id: int,
    forecast_data: schemas.ForecastUpdate,
    db: Session = Depends(get_db)
):
    """Update or create a forecast for a retailer"""
    # Check if retailer exists
    retailer = crud.get_retailer(db, retailer_id)
    if not retailer:
        raise HTTPException(status_code=404, detail="Retailer not found")
    
    # Check if product exists
    product = crud.get_product(db, forecast_data.product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    return crud.update_retailer_forecast(db, retailer_id, forecast_data)