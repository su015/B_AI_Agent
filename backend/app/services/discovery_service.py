import asyncio
from typing import List, Dict, Any
from app.models.crm import Lead, Contact
from app.db.session import SessionLocal

class DiscoveryService:
    def __init__(self):
        pass

    async def discover_leads(self, query: str, location: str, limit: int = 15) -> List[Dict[str, Any]]:
        """
        Discovers leads based on search query and location.
        This is a placeholder for actual API integrations (e.g., Google Maps API, Outscraper).
        """
        # TODO: Implement actual scraping or API integration
        # For now, returning a mock lead for demonstration
        mock_leads = [
            {
                "business_name": f"Mock Cafe {i} in {location}",
                "category": query,
                "address": f"{i} Main St, {location}",
                "website": f"https://mockcafe{i}.com" if i % 2 == 0 else None,
                "reviews_count": 120 + (i * 10),
                "rating": 4.5,
                "source": "Google Maps Mock",
                "phone": "+1234567890",
                "email": f"hello@mockcafe{i}.com" if i % 2 == 0 else None
            }
            for i in range(1, min(limit + 1, 3)) # Max 2 mocks for testing
        ]
        
        return mock_leads
        
    async def process_and_save_discovered_leads(self, query: str, location: str, limit: int = 15):
        """
        Discovers leads and saves them to the database for analysis.
        """
        discovered_data = await self.discover_leads(query, location, limit)
        db = SessionLocal()
        
        saved_leads = []
        try:
            for data in discovered_data:
                # Check if exists
                existing = db.query(Lead).filter(Lead.business_name == data["business_name"]).first()
                if not existing:
                    lead = Lead(
                        business_name=data["business_name"],
                        category=data.get("category"),
                        address=data.get("address"),
                        website=data.get("website"),
                        reviews_count=data.get("reviews_count", 0),
                        rating=data.get("rating", 0.0),
                        source=data.get("source"),
                        status="DISCOVERED"
                    )
                    db.add(lead)
                    db.flush() # To get lead.id
                    
                    # Add contact info
                    if data.get("email") or data.get("phone"):
                        contact = Contact(
                            lead_id=lead.id,
                            email=data.get("email"),
                            phone=data.get("phone"),
                            is_primary=True
                        )
                        db.add(contact)
                        
                    saved_leads.append(lead)
            db.commit()
            return saved_leads
        except Exception as e:
            db.rollback()
            raise e
        finally:
            db.close()

discovery_service = DiscoveryService()
