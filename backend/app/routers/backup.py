from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import JSONResponse, Response
from sqlalchemy.orm import Session
from datetime import datetime
import json
import io

from app.database import get_db
from app import models

router = APIRouter(prefix="/backup", tags=["backup"])

@router.get("/")
async def export_backup(db: Session = Depends(get_db)):
    """Export all data as JSON backup"""
    try:
        # Fetch all data
        distributors = db.query(models.Distributor).all()
        retailers = db.query(models.Retailer).all()
        products = db.query(models.Product).all()
        forecasts = db.query(models.Forecast).all()
        
        # Convert to dict
        backup_data = {
            "export_date": datetime.now().isoformat(),
            "version": "1.0",
            "data": {
                "distributors": [
                    {
                        "id": d.id,
                        "name": d.name,
                        "region": d.region,
                        "contact": d.contact,
                        "created_at": d.created_at.isoformat() if d.created_at else None
                    }
                    for d in distributors
                ],
                "retailers": [
                    {
                        "id": r.id,
                        "name": r.name,
                        "distributor_id": r.distributor_id,
                        "location": r.location,
                        "contact": r.contact,
                        "created_at": r.created_at.isoformat() if r.created_at else None
                    }
                    for r in retailers
                ],
                "products": [
                    {
                        "id": p.id,
                        "name": p.name,
                        "unit": p.unit,
                        "created_at": p.created_at.isoformat() if p.created_at else None
                    }
                    for p in products
                ],
                "forecasts": [
                    {
                        "id": f.id,
                        "retailer_id": f.retailer_id,
                        "product_id": f.product_id,
                        "period": f.period,
                        "quantity": float(f.quantity),
                        "created_at": f.created_at.isoformat() if f.created_at else None,
                        "updated_at": f.updated_at.isoformat() if f.updated_at else None
                    }
                    for f in forecasts
                ]
            }
        }
        
        # Convert to JSON string
        json_data = json.dumps(backup_data, indent=2)
        
        # Return as downloadable file
        return Response(
            content=json_data,
            media_type="application/json",
            headers={
                "Content-Disposition": f'attachment; filename="backup_{datetime.now().strftime("%Y%m%d_%H%M%S")}.json"'
            }
        )
        
    except Exception as e:
        print(f"❌ Export error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Error exporting backup: {str(e)}"
        )

@router.post("/restore")
async def import_backup(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Restore data from a backup JSON file"""
    try:
        # Read and parse JSON
        content = await file.read()
        backup_data = json.loads(content.decode('utf-8'))
        
        if "data" not in backup_data:
            raise HTTPException(status_code=400, detail="Invalid backup format")
        
        data = backup_data["data"]
        
        # Clear existing data (in reverse order to avoid foreign key issues)
        db.query(models.Forecast).delete()
        db.query(models.Retailer).delete()
        db.query(models.Product).delete()
        db.query(models.Distributor).delete()
        db.commit()
        
        # Import distributors
        for dist_data in data.get("distributors", []):
            distributor = models.Distributor(
                id=dist_data["id"],
                name=dist_data["name"],
                region=dist_data.get("region"),
                contact=dist_data.get("contact")
            )
            db.add(distributor)
        db.commit()
        
        # Import products
        for prod_data in data.get("products", []):
            product = models.Product(
                id=prod_data["id"],
                name=prod_data["name"],
                unit=prod_data.get("unit", "units")
            )
            db.add(product)
        db.commit()
        
        # Import retailers
        for ret_data in data.get("retailers", []):
            retailer = models.Retailer(
                id=ret_data["id"],
                name=ret_data["name"],
                distributor_id=ret_data["distributor_id"],
                location=ret_data.get("location"),
                contact=ret_data.get("contact")
            )
            db.add(retailer)
        db.commit()
        
        # Import forecasts
        for fore_data in data.get("forecasts", []):
            forecast = models.Forecast(
                id=fore_data["id"],
                retailer_id=fore_data["retailer_id"],
                product_id=fore_data["product_id"],
                period=fore_data["period"],
                quantity=fore_data["quantity"]
            )
            db.add(forecast)
        db.commit()
        
        return {
            "message": "Backup restored successfully",
            "records": {
                "distributors": len(data.get("distributors", [])),
                "products": len(data.get("products", [])),
                "retailers": len(data.get("retailers", [])),
                "forecasts": len(data.get("forecasts", []))
            }
        }
        
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=400, detail=f"Invalid JSON file: {str(e)}")
    except Exception as e:
        print(f"❌ Restore error: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Error restoring backup: {str(e)}"
        )