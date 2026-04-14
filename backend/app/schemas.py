from pydantic import BaseModel, EmailStr

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class LogCreate(BaseModel):
    source_ip: str
    event_type: str
    message: str


class AlertResponse(BaseModel):
    id: int
    source_ip: str
    alert_type: str
    severity: str
    description: str
    status: str

    class Config:
        from_attributes = True        