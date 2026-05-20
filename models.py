from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from datetime import datetime
from app.database import Base

# 用户表
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    password = Column(String, nullable=False)
    school = Column(String)
    student_id = Column(String)
    is_verified = Column(String, default="pending")
    created_at = Column(DateTime, default=datetime.now)

# 商品表（新增 seller_id 绑定发布人）
class Item(Base):
    __tablename__ = "items"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(String)
    price = Column(Float)
    category = Column(String)
    condition = Column(String)
    trade_location = Column(String)
    seller_contact = Column(String)
    seller_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # 绑定用户ID
    school = Column(String)
    status = Column(String, default="on_sale")  # on_sale 在售 / sold 已售出
    created_at = Column(DateTime, default=datetime.now)

# 举报表
class Report(Base):
    __tablename__ = "reports"
    id = Column(Integer, primary_key=True)
    reporter_id = Column(Integer, ForeignKey("users.id"))
    item_id = Column(Integer, ForeignKey("items.id"))
    reason = Column(String)
    status = Column(String, default="pending")
    created_at = Column(DateTime, default=datetime.now)