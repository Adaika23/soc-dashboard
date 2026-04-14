from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
# to connect to backend
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine, SessionLocal
from . import models, schemas, auth

app = FastAPI(title="SOC Dashboard API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create tables
Base.metadata.create_all(bind=engine)

@app.get("/")
def read_root():
    return {"message": "SOC Dashboard API is running"}

# Database dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Register endpoint
@app.post("/register")
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    hashed_password = auth.hash_password(user.password)

    new_user = models.User(
        name=user.name,
        email=user.email,
        password_hash=hashed_password
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {"message": "User created successfully"}

@app.post("/login")
def login(user: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()

    if not db_user:
        return {"error": "User not found"}

    if not auth.verify_password(user.password, db_user.password_hash):
        return {"error": "Invalid password"}

    token = auth.create_access_token({"sub": db_user.email})

    return {"access_token": token, "token_type": "bearer"}

@app.get("/protected")
def protected_route(user=Depends(auth.verify_token)):
    return {"message": "Access granted", "user": user}

@app.post("/logs")
def create_log(log: schemas.LogCreate, db: Session = Depends(get_db)):
    new_log = models.Log(
        source_ip=log.source_ip,
        event_type=log.event_type,
        message=log.message
    )
    db.add(new_log)
    db.commit()
    db.refresh(new_log)

    # Simple detection rule
    if log.event_type == "failed_login":
        recent_failures = db.query(models.Log).filter(
            models.Log.source_ip == log.source_ip,
            models.Log.event_type == "failed_login"
        ).count()

        if recent_failures >= 3:
            new_alert = models.Alert(
                source_ip=log.source_ip,
                alert_type="Brute Force Attempt",
                severity="high",
                description=f"Multiple failed login attempts detected from {log.source_ip}",
                status="open"
            )
            db.add(new_alert)
            db.commit()

    return {"message": "Log created successfully"}


@app.get("/alerts", response_model=list[schemas.AlertResponse])
def get_alerts(db: Session = Depends(get_db)):
    return db.query(models.Alert).all()