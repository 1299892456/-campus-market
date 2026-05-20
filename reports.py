from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.database import get_db
from app import models

router = APIRouter(prefix="/reports", tags=["reports"])

class ReportCreate(BaseModel):
    item_id: int
    reason: str

@router.post("/")
def create_report(report: ReportCreate, db: Session = Depends(get_db)):
    db_report = models.Report(
        item_id=report.item_id,
        reason=report.reason,
        reporter_id=1
    )
    db.add(db_report)
    db.commit()
    return {"message": "举报成功，我们会尽快处理"}