from app.core.celery_app import celery_app
from app.services.llm_service import llm_service
from app.db.session import SessionLocal
import asyncio

@celery_app.task(name="app.tasks.ai_tasks.generate_business_analysis")
def generate_business_analysis(lead_id: str, website_data: dict):
    """
    Background task to generate AI analysis for a business using Ollama.
    """
    # Celery tasks are synchronous by default, but our service uses httpx AsyncClient.
    # We use asyncio.run to execute the async function inside the sync task.
    prompt = f"Analyze this business based on their website data: {website_data}. Identify strengths and missed opportunities."
    system_prompt = "You are an expert digital marketing consultant."
    
    response = asyncio.run(llm_service.generate_completion(prompt, system_prompt))
    
    # Here we would update the database with the response
    # db = SessionLocal()
    # update_lead_ai_analysis(db, lead_id, response)
    # db.close()
    
    return {"lead_id": lead_id, "status": "completed", "analysis": response}
