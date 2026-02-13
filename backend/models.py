from sqlalchemy import Column, Integer, String, Date, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import declarative_base
from datetime import date

Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String)
    email = Column(String, unique=True, index=True)
    mobile = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    is_active = Column(Boolean, default=True)
    created_at = Column(Date, default=date.today)

class Scheme(Base):
    __tablename__ = "schemes"

    id = Column(Integer, primary_key=True)
    name = Column(String)
    category = Column(String)
    image_url = Column(String)
    expiry_date = Column(Date)
    min_age = Column(Integer)
    max_age = Column(Integer)
    gender = Column(String)
    work_status = Column(String)
    income_group = Column(String)
    living_area = Column(String)
    special_category = Column(String)
    benefit_amount = Column(String, default="₹1,000 / month")
    is_default = Column(Boolean)

class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    scheme_name = Column(String)
    user_id = Column(Integer, index=True) # Will link to User.id later
    user_name = Column(String)
    status = Column(String, default="Pending")
    rejection_reason = Column(String, nullable=True)
    applied_at = Column(Date)

class FamilyMember(Base):
    __tablename__ = "family_members"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    name = Column(String)
    age = Column(Integer)
    relation = Column(String)
