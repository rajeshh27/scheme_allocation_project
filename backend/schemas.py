from pydantic import BaseModel
from typing import Optional

class UserEligibility(BaseModel):
    ageGroup: str
    gender: Optional[str] = None
    maritalStatus: Optional[str] = None
    livingArea: Optional[str] = None
    state: Optional[str] = None
    education: Optional[str] = None
    workStatus: Optional[str] = None
    familyIncome: Optional[str] = None
    specialCategory: Optional[str] = None # Handling as string for now, could be list

class ApplicationCreate(BaseModel):
    scheme_name: str
    user_name: str
    user_email: str
    user_mobile: str
    user_address: str

class FamilyMemberCreate(BaseModel):
    user_mobile: str
    name: str
    age: int
    relation: str

class FamilyMemberResponse(FamilyMemberCreate):
    id: int
    
    class Config:
        from_attributes = True

