from app.core.celery_app import celery_app
from app.services.scraper_service import scraper_service
from app.db.session import SessionLocal
from app.models.crm import Lead, Contact
import httpx
from bs4 import BeautifulSoup
import re
import asyncio

@celery_app.task(name="app.tasks.scraper_tasks.scrape_website")
def scrape_website(lead_id: str, url: str):
    """
    Background task to scrape and analyze a website using Playwright.
    """
    analysis_result = asyncio.run(scraper_service.analyze_website(url))
    return {"lead_id": lead_id, "status": "completed", "result": analysis_result}

@celery_app.task(name="app.tasks.scraper_tasks.scrape_contact_info")
def scrape_contact_info(lead_id: int):
    """
    Background task to scrape a business website and extract deeply nested contact info.
    """
    db = SessionLocal()
    try:
        lead = db.query(Lead).filter(Lead.id == lead_id).first()
        if not lead or not lead.website:
            return
            
        contact = db.query(Contact).filter(Contact.lead_id == lead.id).first()
        if not contact:
            contact = Contact(lead_id=lead.id, is_primary=True)
            db.add(contact)
            
        if "instagram.com" in lead.website or "facebook.com" in lead.website:
            return
            
        try:
            with httpx.Client(timeout=10.0, follow_redirects=True) as client:
                headers = {"User-Agent": "Mozilla/5.0"}
                url = lead.website if lead.website.startswith("http") else f"https://{lead.website}"
                res = client.get(url, headers=headers)
                
                if res.status_code == 200:
                    soup = BeautifulSoup(res.text, 'html.parser')
                    
                    # 1. Look for email
                    if not contact.email:
                        # Find mailto links
                        mailtos = soup.find_all('a', href=re.compile(r'^mailto:'))
                        if mailtos:
                            contact.email = mailtos[0]['href'].replace('mailto:', '').split('?')[0]
                        else:
                            # Regex on text
                            email_match = re.search(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', soup.get_text())
                            if email_match:
                                contact.email = email_match.group(0)
                                
                    # 2. Look for whatsapp
                    if not contact.whatsapp:
                        wa_links = soup.find_all('a', href=re.compile(r'wa\.me/|api\.whatsapp\.com/'))
                        if wa_links:
                            contact.whatsapp = wa_links[0]['href']
                            
                    # 3. Look for instagram
                    if not contact.instagram:
                        ig_links = soup.find_all('a', href=re.compile(r'instagram\.com/'))
                        if ig_links:
                            contact.instagram = ig_links[0]['href']
                            
                    # 4. Look for facebook (stored in linkedin for now)
                    if not contact.linkedin:
                        fb_links = soup.find_all('a', href=re.compile(r'facebook\.com/'))
                        if fb_links:
                            contact.linkedin = fb_links[0]['href']
                            
                    db.commit()
        except Exception as e:
            print(f"Failed to scrape website {lead.website}: {e}")
            
    finally:
        db.close()
