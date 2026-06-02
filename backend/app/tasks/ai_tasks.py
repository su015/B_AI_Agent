from app.core.celery_app import celery_app
from app.services.ai_service import ai_service
from app.db.session import SessionLocal
from app.models.crm import Lead
import asyncio

@celery_app.task(name="app.tasks.ai_tasks.generate_business_analysis")
def generate_business_analysis(lead_id: int):
    """
    Background task to generate AI analysis for a business using Ollama.
    """
    db = SessionLocal()
    try:
        lead = db.query(Lead).filter(Lead.id == lead_id).first()
        if not lead:
            return {"status": "error", "message": "Lead not found"}
            
        lead.status = "ANALYZING"
        db.commit()
        
        lead_data = {
            "business_name": lead.business_name,
            "category": lead.category,
            "address": lead.address,
            "website": lead.website,
            "reviews_count": lead.reviews_count
        }
        
        analysis = asyncio.run(ai_service.analyze_business(lead_data))
        
        # Update lead with analysis results
        lead.has_website = bool(lead.website)
        lead.business_summary = analysis.get("business_summary")
        lead.website_health_score = analysis.get("website_health_score", 0)
        lead.opportunity_score = analysis.get("opportunity_score", 0)
        lead.strengths = analysis.get("strengths")
        lead.weaknesses = analysis.get("weaknesses")
        lead.missed_opportunities = analysis.get("missed_opportunities")
        lead.recommended_services = analysis.get("recommended_services")
        lead.generated_message = analysis.get("generated_message")
        
        # Calculate lead priority score based on DELTA X logic
        score = 0
        if not lead.has_website:
            score += 50
        elif lead.website_health_score < 50:
            score += 30
            
        if lead.reviews_count > 50:
            score += 20
            
        lead.lead_priority_score = min(score + analysis.get("opportunity_score", 0), 100)
        lead.status = "PENDING_APPROVAL"
        
        db.commit()
        return {"lead_id": lead_id, "status": "completed"}
    except Exception as e:
        db.rollback()
        return {"lead_id": lead_id, "status": "error", "message": str(e)}
    finally:
        db.close()
