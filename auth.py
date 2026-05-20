from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models import User

router = APIRouter()

# 依赖获取数据库
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# 数据校验模型
class RegisterForm(BaseModel):
    username: str
    password: str
    school: str
    student_id: str

class LoginForm(BaseModel):
    username: str
    password: str

# 注册
@router.post("/register")
def register(form: RegisterForm, db: Session = Depends(get_db)):
    # 检查用户名是否已存在
    exist_user = db.query(User).filter(User.username == form.username).first()
    if exist_user:
        raise HTTPException(status_code=400, detail="用户名已存在")
    
    new_user = User(
        username=form.username,
        password=form.password,
        school=form.school,
        student_id=form.student_id
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"msg":"注册成功", "user_id":new_user.id}

# 登录
@router.post("/login")
def login(form: LoginForm, db: Session = Depends(get_db)):
    user = db.query(User).filter(
        User.username == form.username,
        User.password == form.password
    ).first()
    if not user:
        raise HTTPException(status_code=400, detail="用户名或密码错误")
    return {
        "msg":"登录成功",
        "user_id":user.id,
        "username":user.username,
        "school":user.school
    }