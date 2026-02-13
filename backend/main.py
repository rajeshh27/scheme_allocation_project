from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database import SessionLocal
from backend.models import Scheme, Application, FamilyMember
from backend.schemas import UserEligibility, ApplicationCreate, FamilyMemberCreate
from backend.matching import match_scheme
from backend.external_api import external_api
from backend.cache import cache
from datetime import date
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Scheme Allocation API", version="1.0.0")

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/")
def root():
    return {
        "status": "Scheme Allocation API running",
        "message": "Backend is live"
    }

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/api/schemes/matched")
def get_matched_schemes(user: UserEligibility, db: Session = Depends(get_db)):
    schemes = db.query(Scheme).all()
    matched = [s for s in schemes if match_scheme(user, s)]

    if matched:
        return matched

    # fallback default schemes
    return db.query(Scheme).filter(Scheme.is_default == True).all()

@app.get("/api/schemes/default")
def get_default_schemes(db: Session = Depends(get_db)):
    return db.query(Scheme).filter(Scheme.is_default == True).all()

@app.post("/api/apply")
def apply_for_scheme(application: ApplicationCreate, db: Session = Depends(get_db)):
    db_application = Application(
        scheme_name=application.scheme_name,
        user_name=application.user_name,
        user_email=application.user_email,
        user_mobile=application.user_mobile,
        user_address=application.user_address,
        applied_at=date.today(),
        status="Pending"
    )
    db.add(db_application)
    db.commit()
    db.refresh(db_application)
    return {"message": "Application submitted successfully", "application_id": db_application.id}

@app.get("/api/schemes")
def get_all_schemes(db: Session = Depends(get_db)):
    return db.query(Scheme).all()

@app.get("/api/schemes/external")
def get_external_schemes():
    """
    Fetch schemes from external API (MyScheme)
    Returns real government schemes with caching
    """
    try:
        # Check cache first
        cached_schemes = cache.get('external_schemes')
        if cached_schemes:
            logger.info("Returning cached external schemes")
            return {
                "source": "cache",
                "count": len(cached_schemes),
                "schemes": cached_schemes
            }
        
        # Fetch from external API
        logger.info("Fetching schemes from external API")
        schemes = external_api.fetch_schemes()
        
        if schemes:
            # Cache for 1 hour
            cache.set('external_schemes', schemes, ttl_seconds=3600)
            logger.info(f"Fetched and cached {len(schemes)} external schemes")
            return {
                "source": "external_api",
                "count": len(schemes),
                "schemes": schemes
            }
        else:
            logger.warning("No schemes fetched from external API")
            return {
                "source": "external_api",
                "count": 0,
                "schemes": [],
                "message": "No schemes available from external source"
            }
            
    except Exception as e:
        logger.error(f"Error fetching external schemes: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to fetch external schemes. Please try again later."
        )

@app.get("/api/applications/{user_mobile}")
def get_user_applications(user_mobile: str, db: Session = Depends(get_db)):
    return db.query(Application).filter(Application.user_mobile == user_mobile).all()

@app.post("/api/family")
def add_family_member(member: FamilyMemberCreate, db: Session = Depends(get_db)):
    db_member = FamilyMember(
        user_mobile=member.user_mobile,
        name=member.name,
        age=member.age,
        relation=member.relation
    )
    db.add(db_member)
    db.commit()
    db.refresh(db_member)
    return db_member

@app.get("/api/family/{user_mobile}")
def get_family_members(user_mobile: str, db: Session = Depends(get_db)):
    return db.query(FamilyMember).filter(FamilyMember.user_mobile == user_mobile).all()
