from sqlalchemy.orm import Session
from database import SessionLocal, engine
from models import Base, Scheme
from datetime import date

# Create tables
Base.metadata.create_all(bind=engine)

def seed_data():
    db = SessionLocal()

    # Check if data exists - we want to force update if we are actively developing, 
    # but for now we'll assume the user will delete the DB or we rely on this check.
    # To Ensure new schemes are added, let's just delete all and re-add or just check if specific ones exist?
    # Simplest for this task: Delete all existing matches or just drop the table. 
    # But I can't easily drop tables here without more imports.
    # I'll just check count. If count is low, add more? 
    # Or better: I will manually delete the schemes.db file using run_command before running this.
    
    if db.query(Scheme).first():
        print("Data already exists. Clearing existing data to re-seed...")
        db.query(Scheme).delete()
        db.commit()

    schemes = [
        Scheme(
            name="Post Matric Scholarship",
            category="Scholarship",
            image_url="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80",
            expiry_date=date(2025, 12, 31),
            min_age=16,
            max_age=25,
            gender="Any",
            work_status="Student",
            income_group="Below 1L",
            living_area="Any",
            special_category=None,
            is_default=False
        ),
        Scheme(
            name="Merit-cum-Means Scholarship",
            category="Scholarship",
            image_url="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80",
            expiry_date=date(2025, 12, 31),
            min_age=16,
            max_age=30,
            gender="Any",
            work_status="Student",
            income_group="Below 2.5L",
            living_area="Any",
            special_category="Minority",
            is_default=False
        ),
        Scheme(
            name="National Overseas Scholarship",
            category="Higher Study",
            image_url="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80",
            expiry_date=date(2026, 3, 31),
            min_age=20,
            max_age=35,
            gender="Any",
            work_status="Student",
            income_group="Below 6L",
            living_area="Any",
            special_category="SC/ST",
            is_default=False
        ),
        Scheme(
            name="PM Research Fellowship (PMRF)",
            category="Higher Study",
            image_url="https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80",
            expiry_date=date(2026, 12, 31),
            min_age=22,
            max_age=35,
            gender="Any",
            work_status="Student",
            income_group="Any",
            living_area="Any",
            special_category=None,
            is_default=False
        ),
        Scheme(
            name="PM Awas Yojana (PMAY-G)",
            category="Housing",
            image_url="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80",
            expiry_date=date(2027, 3, 31),
            min_age=18,
            max_age=70,
            gender="Any",
            work_status="Any",
            income_group="Below 1L",
            living_area="Rural",
            special_category=None,
            is_default=False
        ),
        Scheme(
            name="PM Kisan Samman Nidhi",
            category="Agriculture",
            image_url="https://images.unsplash.com/photo-1625246333195-f8196812c850?auto=format&fit=crop&w=800&q=80",
            expiry_date=date(2026, 3, 31),
            min_age=18,
            max_age=70,
            gender="Any",
            work_status="Farmer",
            income_group="Any",
            living_area="Rural",
            special_category=None,
            is_default=False
        ),
        Scheme(
            name="Pradhan Mantri Kaushal Vikas Yojana",
            category="Employment",
            image_url="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80",
            expiry_date=date(2026, 12, 31),
            min_age=15,
            max_age=45,
            gender="Any",
            work_status="Unemployed",
            income_group="Any",
            living_area="Any",
            special_category="Youth",
            is_default=True
        ),
        Scheme(
            name="Sukanya Samriddhi Yojana",
            category="Child Welfare",
            image_url="https://images.unsplash.com/photo-1513159446162-54eb8bdaa79b?auto=format&fit=crop&w=800&q=80",
            expiry_date=date(2030, 1, 1),
            min_age=0,
            max_age=10,
            gender="Female",
            work_status="Any",
            income_group="Any",
            living_area="Any",
            special_category=None,
            is_default=False
        ),
        Scheme(
            name="National Social Assistance Programme (NSAP)",
            category="Pension",
            image_url="https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?auto=format&fit=crop&w=800&q=80",
            expiry_date=date(2030, 12, 31),
            min_age=60,
            max_age=100,
            gender="Any",
            work_status="Any",
            income_group="Below 1L",
            living_area="Any",
            special_category=None,
            is_default=True
        ),
        Scheme(
            name="Ayushman Bharat - PMJAY",
            category="Health",
            image_url="https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=800&q=80",
            expiry_date=date(2025, 12, 31),
            min_age=0,
            max_age=100,
            gender="Any",
            work_status="Any",
            income_group="Below 1L",
            living_area="Any",
            special_category=None,
            is_default=True
        )
    ]

    db.add_all(schemes)
    db.commit()
    print("Database seeded successfully!")
    db.close()

if __name__ == "__main__":
    seed_data()
