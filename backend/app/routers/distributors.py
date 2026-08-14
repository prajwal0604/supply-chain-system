from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app import crud, schemas
from app.database import get_db

router = APIRouter(prefix="/distributors", tags=["distributors"])

@router.get("/", response_model=List[schemas.Distributor])
def get_distributors(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all distributors"""
    distributors = crud.get_distributors(db, skip=skip, limit=limit)
    return distributors

@router.get("/{distributor_id}", response_model=schemas.Distributor)
def get_distributor(distributor_id: int, db: Session = Depends(get_db)):
    """Get a specific distributor by ID"""
    distributor = crud.get_distributor(db, distributor_id)
    if not distributor:
        raise HTTPException(status_code=404, detail="Distributor not found")
    return distributor

@router.get("/{distributor_id}/retailers", response_model=List[schemas.Retailer])
def get_distributor_retailers(distributor_id: int, db: Session = Depends(get_db)):
    """Get all retailers for a distributor"""
    distributor = crud.get_distributor(db, distributor_id)
    if not distributor:
        raise HTTPException(status_code=404, detail="Distributor not found")
    retailers = crud.get_retailers_by_distributor(db, distributor_id)
    return retailers

@router.post("/", response_model=schemas.Distributor, status_code=status.HTTP_201_CREATED)
def create_distributor(distributor: schemas.DistributorCreate, db: Session = Depends(get_db)):
    """Create a new distributor"""
    return crud.create_distributor(db, distributor)

@router.delete("/{distributor_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_distributor(distributor_id: int, db: Session = Depends(get_db)):
    """Delete a distributor"""
    success = crud.delete_distributor(db, distributor_id)
    if not success:
        raise HTTPException(status_code=404, detail="Distributor not found")
    return None