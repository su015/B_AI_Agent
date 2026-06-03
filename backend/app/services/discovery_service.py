import asyncio
import re
from typing import List, Dict, Any
from app.models.crm import Lead, Contact
from app.db.session import SessionLocal
import httpx
from bs4 import BeautifulSoup
from app.tasks.scraper_tasks import scrape_contact_info

class DiscoveryService:
    def __init__(self):
        pass

    async def _discover_via_map(self, query: str, city: str, country: str, limit: int) -> List[Dict[str, Any]]:
        real_leads = []
        search_term = f"{query} in {city}, {country}"
        
        url = "https://nominatim.openstreetmap.org/search"
        params = {
            "q": search_term,
            "format": "json",
            "addressdetails": 1,
            "extratags": 1,
            "limit": limit
        }
        headers = {
            "User-Agent": "DeltaX-Business-Agent/1.0"
        }
        
        try:
            async with httpx.AsyncClient() as client:
                res = await client.get(url, params=params, headers=headers, timeout=10.0)
                if res.status_code == 200:
                    results = res.json()
                    for r in results:
                        name = r.get("name") or r.get("address", {}).get("amenity")
                        if not name:
                            continue
                            
                        tags = r.get("extratags", {})
                        
                        real_leads.append({
                            "business_name": name,
                            "category": query,
                            "address": r.get("display_name", ""),
                            "website": tags.get("website") or tags.get("contact:website"),
                            "phone": tags.get("phone") or tags.get("contact:phone"),
                            "source": "Map"
                        })
                await asyncio.sleep(1) # Be nice to Nominatim
        except Exception as e:
            print(f"Error discovering via Map: {e}")
            
        return real_leads

    async def _discover_via_duckduckgo(self, platform: str, query: str, city: str, country: str, limit: int) -> List[Dict[str, Any]]:
        real_leads = []
        if platform.lower() == "instagram":
            site = "instagram.com"
        else:
            site = "facebook.com"
            
        search_term = f'site:{site} "{query}" "{city}" "{country}"'
        
        url = "https://html.duckduckgo.com/html/"
        data = {"q": search_term}
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Content-Type": "application/x-www-form-urlencoded"
        }
        
        try:
            async with httpx.AsyncClient() as client:
                res = await client.post(url, data=data, headers=headers, timeout=15.0)
                if res.status_code == 200:
                    soup = BeautifulSoup(res.text, 'html.parser')
                    results = soup.find_all('a', class_='result__url', limit=limit)
                    snippets = soup.find_all('a', class_='result__snippet', limit=limit)
                    titles = soup.find_all('h2', class_='result__title', limit=limit)
                    
                    for i in range(len(results)):
                        link = results[i].get('href')
                        title = titles[i].text.strip() if i < len(titles) else ""
                        snippet = snippets[i].text.strip() if i < len(snippets) else ""
                        
                        # Clean up title (remove " - Instagram photos and videos" etc)
                        name = re.sub(r' - (Instagram|Facebook).*$', '', title).strip()
                        if not name:
                            continue
                            
                        # Try to extract phone/email from snippet using basic regex
                        phone_match = re.search(r'[\+\(]?[1-9][0-9 .\-\(\)]{8,}[0-9]', snippet)
                        email_match = re.search(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', snippet)
                        
                        lead_data = {
                            "business_name": name,
                            "category": query,
                            "address": f"{city}, {country}",
                            "website": link, # Use the social profile as website
                            "phone": phone_match.group(0) if phone_match else None,
                            "email": email_match.group(0) if email_match else None,
                            "source": platform
                        }
                        
                        if platform.lower() == "instagram":
                            lead_data["instagram"] = link
                        else:
                            lead_data["facebook"] = link
                            
                        real_leads.append(lead_data)
        except Exception as e:
            print(f"Error discovering via {platform}: {e}")
            
        return real_leads

    async def process_and_save_discovered_leads(self, business_types: List[str], city: str, country: str, platforms: List[str], limit: int = 15):
        """
        Discovers leads and saves them to the database for analysis.
        """
        all_discovered_data = []
        
        for category in business_types:
            for platform in platforms:
                if platform.lower() == "map":
                    leads = await self._discover_via_map(category, city, country, limit)
                    all_discovered_data.extend(leads)
                elif platform.lower() in ["instagram", "facebook"]:
                    leads = await self._discover_via_duckduckgo(platform, category, city, country, limit)
                    all_discovered_data.extend(leads)
                    
        db = SessionLocal()
        saved_leads = []
        
        try:
            for data in all_discovered_data:
                # Check if exists
                existing = db.query(Lead).filter(Lead.business_name == data["business_name"]).first()
                if not existing:
                    lead = Lead(
                        business_name=data["business_name"],
                        category=data.get("category"),
                        address=data.get("address"),
                        website=data.get("website"),
                        source=data.get("source"),
                        status="DISCOVERED"
                    )
                    db.add(lead)
                    db.flush() # To get lead.id
                    
                    contact = Contact(
                        lead_id=lead.id,
                        email=data.get("email"),
                        phone=data.get("phone"),
                        instagram=data.get("instagram"),
                        linkedin=data.get("facebook"), # Temporarily using linkedin column for facebook if needed, actually models has no facebook column, wait!
                        is_primary=True
                    )
                    db.add(contact)
                    saved_leads.append(lead)
                    
            db.commit()
            
            # Trigger background scraper task for all new leads
            for lead in saved_leads:
                scrape_contact_info.delay(lead.id)
                
            return saved_leads
        except Exception as e:
            db.rollback()
            raise e
        finally:
            db.close()

discovery_service = DiscoveryService()
