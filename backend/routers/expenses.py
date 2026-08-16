from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter(prefix="/api/expenses", tags=["expenses"])

expenses_db = [
    {
        "id": "exp-1",
        "group_id": "grp-1",
        "title": "Hotel Booking — 3 nights",
        "category": "accommodation",
        "amount": 9600,
        "currency": "INR",
        "paid_by": "user-1",
        "split_type": "equal",
        "date": "2025-03-02",
        "notes": "Booked on MakeMyTrip",
        "tags": ["hotel", "pre-paid"],
        "members": ["user-1", "user-2", "user-3", "user-4"]
    },
    {
        "id": "exp-2",
        "group_id": "grp-1",
        "title": "Beach dinner at Thalassa",
        "category": "food",
        "amount": 4200,
        "currency": "INR",
        "paid_by": "user-2",
        "split_type": "equal",
        "date": "2025-03-03",
        "notes": "Amazing dinner",
        "tags": ["dinner"],
        "members": ["user-1", "user-2", "user-3", "user-4"]
    }
]

class ExpenseCreate(BaseModel):
    group_id: str
    title: str
    category: str
    amount: float
    paid_by: str
    split_type: str = "equal"
    date: str
    notes: Optional[str] = ""

@router.get("/")
def get_expenses():
    return {"status": "success", "expenses": expenses_db}

@router.post("/")
def create_expense(exp: ExpenseCreate):
    new_exp = {
        "id": f"exp-{len(expenses_db)+1}",
        "group_id": exp.group_id,
        "title": exp.title,
        "category": exp.category,
        "amount": exp.amount,
        "currency": "INR",
        "paid_by": exp.paid_by,
        "split_type": exp.split_type,
        "date": exp.date,
        "notes": exp.notes,
        "tags": ["new"],
        "members": ["user-1", "user-2", "user-3", "user-4"]
    }
    expenses_db.insert(0, new_exp)
    return {"status": "success", "expense": new_exp}
