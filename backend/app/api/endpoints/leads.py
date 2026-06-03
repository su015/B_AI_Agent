from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from app.api.deps import get_db
from app.models.crm import Lead
from app.services.discovery_service import discovery_service
from app.tasks.ai_tasks import generate_business_analysis
from typing import List, Dict, Any

router = APIRouter()

from pydantic import BaseModel

class DiscoverRequest(BaseModel):
    business_types: List[str]
    city: str
    country: str
    platforms: List[str]
    limit: int = 15

@router.post("/discover")
async def discover_leads(req: DiscoverRequest):
    """
    Trigger the discovery engine to find new businesses and save them to the DB.
    """
    try:
        leads = await discovery_service.process_and_save_discovered_leads(
            business_types=req.business_types,
            city=req.city,
            country=req.country,
            platforms=req.platforms,
            limit=req.limit
        )
        return {"status": "success", "discovered_count": len(leads)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{lead_id}/analyze")
async def analyze_lead(lead_id: str, db: Session = Depends(get_db)):
    """
    Triggers the AI analysis workflow for a specific lead via Celery background tasks.
    """
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
        
    if lead.status in ["ANALYZING", "PENDING_APPROVAL"]:
        return {"status": "already_processing"}
        
    # Queue celery task
    generate_business_analysis.delay(lead_id)
    
    return {"status": "queued", "message": "Lead analysis started in the background"}

@router.get("/")
def get_leads(db: Session = Depends(get_db)):
    """
    Get all leads, ordered by priority score, including their contacts.
    """
    from sqlalchemy.orm import joinedload
    return db.query(Lead).options(joinedload(Lead.contacts)).order_by(Lead.lead_priority_score.desc()).all()

@router.post("/{lead_id}/approve")
def approve_lead_message(lead_id: int, db: Session = Depends(get_db)):
    """
    Approve the generated message for sending.
    """
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
        
    lead.status = "APPROVED"
    db.commit()
    return {"status": "approved"}
