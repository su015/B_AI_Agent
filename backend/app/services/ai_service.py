import json
import logging
import httpx
from typing import Dict, Any

# Connection to Ollama container
OLLAMA_URL = "http://ollama:11434/api/generate"
MODEL_NAME = "qwen2.5" # Update this to qwen3 or desired model

logger = logging.getLogger(__name__)

class AIService:
    def __init__(self):
        pass

    async def generate_response(self, prompt: str, system: str = "") -> str:
        """Helper to call local Ollama instance"""
        try:
            async with httpx.AsyncClient() as client:
                payload = {
                    "model": MODEL_NAME,
                    "prompt": prompt,
                    "system": system,
                    "stream": False
                }
                response = await client.post(OLLAMA_URL, json=payload, timeout=60.0)
                response.raise_for_status()
                return response.json().get("response", "")
        except Exception as e:
            logger.error(f"Error calling Ollama: {e}")
            return ""

    async def analyze_business(self, lead_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyzes business data and generates insights based on if they have a website."""
        
        has_website = bool(lead_data.get("website"))
        business_info = f"Name: {lead_data.get('business_name')}\nCategory: {lead_data.get('category')}\nAddress: {lead_data.get('address')}\nReviews: {lead_data.get('reviews_count')}"
        
        system_prompt = "You are a Senior Software Architect and Growth Automation Expert at DELTA X. Analyze the business and return ONLY a valid JSON object."
        
        if not has_website:
            prompt = f"""
            Analyze the following business that DOES NOT have a website:
            {business_info}
            
            Return a JSON object with these exact keys:
            - business_summary (string)
            - opportunity_score (integer 1-100)
            - recommended_services (list of strings, e.g., ["Website Development", "QR Menu"])
            - generated_message (string: A personalized outreach message mentioning their strong reviews but lack of a website, and how DELTA X can help. Do not use generic spam.)
            """
        else:
            # Note: In a real flow, we would inject scraped website text here
            prompt = f"""
            Analyze the following business that HAS a website ({lead_data.get('website')}):
            {business_info}
            
            Return a JSON object with these exact keys:
            - website_health_score (integer 1-100)
            - upgrade_opportunity_score (integer 1-100)
            - strengths (list of strings)
            - weaknesses (list of strings)
            - missed_opportunities (list of strings)
            - recommended_services (list of strings, e.g., ["Website Redesign", "SEO Optimization"])
            - generated_message (string: A personalized outreach message mentioning their current website and how DELTA X can improve it.)
            """
            
        response_text = await self.generate_response(prompt, system_prompt)
        
        # Clean up Markdown JSON blocks if Ollama returned them
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0].strip()
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0].strip()
            
        try:
            return json.loads(response_text)
        except json.JSONDecodeError:
            logger.error(f"Failed to parse AI response as JSON: {response_text}")
            return {}

ai_service = AIService()
