from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter(prefix="/api/groups", tags=["groups"])

# Mock database
groups_db = [
    {
        "id": "grp-1",
        "name": "Goa Trip 🏖️",
        "description": "Beach vacation — March 2025",
        "mode": "trip",
        "currency": "INR",
        "members": ["user-1", "user-2", "user-3", "user-4"],
        "total_expenses": 28400,
        "your_share": 7100,
        "you_owe": 1450,
        "you_are_owed": 0,
        "created_at": "2025-03-01",
        "is_settled": False,
        "color": "#6C63FF",
        "invite_code": "GOA2025"
    },
    {
        "id": "grp-2",
        "name": "Hostel Room 4B 🏠",
        "description": "Monthly shared expenses",
        "mode": "hostel",
        "currency": "INR",
        "members": ["user-1", "user-5", "user-6"],
        "total_expenses": 9600,
        "your_share": 3200,
        "you_owe": 0,
        "you_are_owed": 1800,
        "created_at": "2025-01-01",
        "is_settled": False,
        "color": "#10B981",
        "invite_code": "ROOM4B"
    }
]

class GroupCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    mode: str = "general"
    currency: str = "INR"

@router.get("/")
def get_groups():
    return {"status": "success", "groups": groups_db}

@router.post("/")
def create_group(group: GroupCreate):
    new_group = {
        "id": f"grp-{len(groups_db)+1}",
        "name": group.name,
        "description": group.description,
        "mode": group.mode,
        "currency": group.currency,
        "members": ["user-1"],
        "total_expenses": 0,
        "your_share": 0,
        "you_owe": 0,
        "you_are_owed": 0,
        "created_at": "2025-07-23",
        "is_settled": False,
        "color": "#6C63FF",
        "invite_code": f"INV{len(groups_db)+1}"
    }
    groups_db.append(new_group)
    return {"status": "success", "group": new_group}
