from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app import crud, schemas
from app.database import get_db

router = APIRouter(prefix="/forecast", tags=["forecast"])

@router.get("/summary", response_model=schemas.SummaryReport)
def get_forecast_summary(
    period: str = Query(..., pattern=r'^\d{4}-\d{2}$', description="Period in YYYY-MM format"),
    db: Session = Depends(get_db)
):
    """Get summary forecast report for a specific period"""
    report = crud.get_distributor_forecast_report(db, period)
    
    # Calculate total retailers
    total_retailers = sum(d["retailer_count"] for d in report["distributors"])
    
    return schemas.SummaryReport(
        period=report["period"],
        total_forecast=report["total_forecast"],
        distributor_count=report["total_distributors"],
        retailer_count=total_retailers,
        distributors=report["distributors"]
    )

@router.get("/report/by-distributor", response_model=schemas.DistributorReport)
def get_distributor_report(
    period: str = Query(..., pattern=r'^\d{4}-\d{2}$', description="Period in YYYY-MM format"),
    db: Session = Depends(get_db)
):
    """Get distributor-wise forecast report for a specific period"""
    report = crud.get_distributor_forecast_report(db, period)
    
    return schemas.DistributorReport(
        period=report["period"],
        total_forecast=report["total_forecast"],
        total_distributors=report["total_distributors"],
        distributors=report["distributors"]
    )

@router.get("/retailer/{retailer_id}", response_model=List[schemas.Forecast])
def get_retailer_forecasts(
    retailer_id: int,
    period: Optional[str] = Query(None, pattern=r'^\d{4}-\d{2}$'),
    db: Session = Depends(get_db)
):
    """Get all forecasts for a retailer, optionally filtered by period"""
    retailer = crud.get_retailer(db, retailer_id)
    if not retailer:
        raise HTTPException(status_code=404, detail="Retailer not found")
    
    forecasts = crud.get_forecasts_by_retailer(db, retailer_id)
    
    if period:
        forecasts = [f for f in forecasts if f.period == period]
    
    # Add product names
    for forecast in forecasts:
        if forecast.product:
            forecast.product_name = forecast.product.name
        if forecast.retailer:
            forecast.retailer_name = forecast.retailer.name
    
    return forecasts