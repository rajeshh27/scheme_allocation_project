from backend.matching import match_scheme
from backend.schemas import UserEligibility
from backend.models import Scheme
from backend.database import SessionLocal
import traceback

# Mock user data (same as before)
user_data = {
    "ageGroup": "18-25",
    "gender": "Female",
    "maritalStatus": "Single",
    "livingArea": "Urban",
    "state": "Maharashtra",
    "education": "Graduate",
    "workStatus": "Student",
    "familyIncome": "Low",
    "specialCategory": "None"
}
user = UserEligibility(**user_data)

db = SessionLocal()
try:
    schemes = db.query(Scheme).all()
    print(f"Found {len(schemes)} schemes in DB.")
    
    for scheme in schemes:
        print(f"Checking scheme: {scheme.name} (ID: {scheme.id})")
        try:
            result = match_scheme(user, scheme)
            print(f"  Match: {result}")
        except Exception as e:
            print(f"  CRASH on {scheme.name}: {e}")
            traceback.print_exc()
finally:
    db.close()
