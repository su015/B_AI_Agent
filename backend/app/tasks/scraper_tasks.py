from app.core.celery_app import celery_app
from app.services.scraper_service import scraper_service
import asyncio

@celery_app.task(name="app.tasks.scraper_tasks.scrape_website")
def scrape_website(lead_id: str, url: str):
    """
    Background task to scrape and analyze a website using Playwright.
    """
    # Run the async scraper service synchronously in celery
    analysis_result = asyncio.run(scraper_service.analyze_website(url))
    
    # Here we would update the database with the result
    # db = SessionLocal()
    # update_website_analysis(db, lead_id, analysis_result)
    # db.close()
    
    return {"lead_id": lead_id, "status": "completed", "result": analysis_result}
