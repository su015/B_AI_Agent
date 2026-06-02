from fastapi import APIRouter, Request, HTTPException
import json

router = APIRouter()

@router.post("/stripe")
async def stripe_webhook(request: Request):
    """
    Handles Stripe webhooks for subscriptions and invoice payments.
    """
    payload = await request.body()
    # In production, verify stripe signature using settings.STRIPE_WEBHOOK_SECRET
    
    try:
        event = json.loads(payload)
    except json.decoder.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid payload")
        
    event_type = event.get("type")
    
    if event_type == "invoice.payment_succeeded":
        # Handle successful payment
        pass
    elif event_type == "customer.subscription.deleted":
        # Handle subscription cancellation
        pass
        
    return {"status": "success"}
