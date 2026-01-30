from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
from typing import List, Optional
import json
import random

app = FastAPI(title="Healthcare AI Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class EmergencyRequest(BaseModel):
    symptoms: List[str]
    age: int
    gender: str
    vital_signs: Optional[dict] = None

class ChatMessage(BaseModel):
    message: str
    context: Optional[str] = None

class SeverityResponse(BaseModel):
    severity: str
    priority: int
    recommendations: List[str]
    estimated_wait_time: int

@app.get("/")
async def root():
    return {"message": "Healthcare AI Service is running"}

@app.post("/analyze-emergency", response_model=SeverityResponse)
async def analyze_emergency(request: EmergencyRequest):
    """Analyze emergency severity based on symptoms and vital signs"""
    
    # Simple rule-based severity assessment
    high_priority_symptoms = [
        "chest pain", "difficulty breathing", "severe bleeding", 
        "unconscious", "stroke symptoms", "heart attack"
    ]
    
    medium_priority_symptoms = [
        "fever", "severe pain", "vomiting", "dizziness", "allergic reaction"
    ]
    
    severity_score = 0
    recommendations = []
    
    # Check symptoms
    for symptom in request.symptoms:
        if any(hp in symptom.lower() for hp in high_priority_symptoms):
            severity_score += 3
            recommendations.append(f"Immediate attention required for {symptom}")
        elif any(mp in symptom.lower() for mp in medium_priority_symptoms):
            severity_score += 2
            recommendations.append(f"Monitor {symptom} closely")
        else:
            severity_score += 1
    
    # Age factor
    if request.age > 65 or request.age < 2:
        severity_score += 1
        recommendations.append("Age-related priority consideration")
    
    # Vital signs assessment
    if request.vital_signs:
        if request.vital_signs.get("heart_rate", 0) > 100:
            severity_score += 1
        if request.vital_signs.get("blood_pressure_systolic", 0) > 140:
            severity_score += 1
    
    # Determine severity and wait time
    if severity_score >= 5:
        severity = "CRITICAL"
        priority = 1
        wait_time = 0
    elif severity_score >= 3:
        severity = "HIGH"
        priority = 2
        wait_time = 15
    elif severity_score >= 2:
        severity = "MEDIUM"
        priority = 3
        wait_time = 60
    else:
        severity = "LOW"
        priority = 4
        wait_time = 120
    
    if not recommendations:
        recommendations = ["Standard medical evaluation recommended"]
    
    return SeverityResponse(
        severity=severity,
        priority=priority,
        recommendations=recommendations,
        estimated_wait_time=wait_time
    )

@app.post("/chat")
async def chat_with_ai(message: ChatMessage):
    """Simple chatbot for healthcare queries"""
    
    responses = {
        "bed": "I can help you find available beds. What type of bed are you looking for?",
        "blood": "I can assist with blood inventory queries. Which blood type do you need?",
        "emergency": "For emergencies, please call 911 immediately. I can help assess non-critical situations.",
        "appointment": "I can help you find available appointment slots. Which department?",
        "symptoms": "Please describe your symptoms and I'll help assess the urgency.",
        "default": "I'm here to help with healthcare-related questions. You can ask about bed availability, blood inventory, or symptom assessment."
    }
    
    user_message = message.message.lower()
    
    for key, response in responses.items():
        if key in user_message:
            return {"response": response, "type": "info"}
    
    return {"response": responses["default"], "type": "info"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "AI Healthcare Service"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)