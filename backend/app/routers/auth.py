from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import datetime
import traceback

from app import models, schemas, auth
from app.database import get_db

router = APIRouter(prefix="/auth", tags=["authentication"])

@router.post("/register", response_model=schemas.UserResponse)
def register_user(
    user_data: schemas.UserCreate,
    db: Session = Depends(get_db)
):
    """Register a new user"""
    try:
        print("=" * 50)
        print(f"📝 Registration attempt: {user_data.username}")
        print(f"   Email: {user_data.email}")
        print(f"   Role: {user_data.role}")
        print("=" * 50)
        
        # Check if username exists
        existing_user = db.query(models.User).filter(
            models.User.username == user_data.username
        ).first()
        if existing_user:
            print("❌ Username already exists!")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already registered"
            )
        print("✅ Username is available")
        
        # Check if email exists
        existing_email = db.query(models.User).filter(
            models.User.email == user_data.email
        ).first()
        if existing_email:
            print("❌ Email already exists!")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        print("✅ Email is available")
        
        # Hash password
        print("🔐 Hashing password...")
        hashed_password = auth.get_password_hash(user_data.password)
        print(f"✅ Password hashed: {hashed_password[:30]}...")
        
        # Create user
        db_user = models.User(
            username=user_data.username,
            email=user_data.email,
            password_hash=hashed_password,
            role=user_data.role
        )
        
        print("💾 Saving to database...")
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        
        print(f"✅ User registered successfully!")
        print(f"   ID: {db_user.id}")
        print("=" * 50)
        
        return db_user
        
    except HTTPException:
        raise
    except Exception as e:
        print("=" * 50)
        print(f"❌ Registration error: {e}")
        print("Traceback:")
        traceback.print_exc()
        print("=" * 50)
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Registration failed: {str(e)}"
        )

@router.post("/login", response_model=schemas.Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """Login and get access token"""
    # Authenticate user
    user = auth.authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Update last login
    user.last_login = datetime.utcnow()
    db.commit()
    
    # Create access token
    access_token = auth.create_access_token(
        data={
            "sub": user.username,
            "role": user.role,
            "user_id": user.id
        }
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@router.get("/me", response_model=schemas.UserResponse)
def get_current_user_info(
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Get current user information"""
    return current_user

@router.post("/logout")
def logout():
    """Logout (client-side token removal)"""
    return {"message": "Logged out successfully"}