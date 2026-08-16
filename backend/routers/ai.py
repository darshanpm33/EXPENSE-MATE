from fastapi import APIRouter, HTTPException, Body
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from services.ai_service import ai_service

router = APIRouter(prefix="/api/ai", tags=["ai"])

class ChatRequest(BaseModel):
    message: str
    context: Optional[Dict[str, Any]] = None
    history: Optional[List[Dict[str, Any]]] = None

class ReceiptScanRequest(BaseModel):
    image_base64: str

@router.post("/chat")
def ai_chat(req: ChatRequest):
    """Generates AI assistant response using AWS Bedrock Nova Lite."""
    response_text = ai_service.chat_completion(req.message)
    return {
        "status": "success",
        "response": response_text
    }

@router.post("/scan-receipt")
def scan_receipt(req: ReceiptScanRequest):
    """Scans receipt image using AI OCR."""
    ocr_result = ai_service.scan_receipt_base64(req.image_base64)
    return {
        "status": "success",
        "result": ocr_result
    }

@router.get("/insights")
def get_insights():
    """Returns AI financial insights."""
    return {
        "status": "success",
        "insights": [
            {
                "id": "ins-1",
                "type": "warning",
                "title": "Food spending up 42%",
                "description": "You spent ₹6,840 on food this month — 42% more than last month.",
                "action": "Set a food budget",
                "icon": "🍽️"
            },
            {
                "id": "ins-2",
                "type": "success",
                "title": "Potential savings: ₹900",
                "description": "Cutting weekend dining out by 2 visits saves ₹900/month.",
                "action": "See details",
                "icon": "💰"
            }
        ]
    }
