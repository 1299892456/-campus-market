from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import json
import os
import random

# ====================== 阿里云短信依赖 ======================
from aliyunsdkcore.client import AcsClient
from aliyunsdkcore.request import CommonRequest

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ====================== 阿里云短信配置（已脱敏，适合上传GitHub） ======================
ALIYUN_ACCESS_KEY_ID = "你的阿里云AccessKey ID"
ALIYUN_ACCESS_KEY_SECRET = "你的阿里云AccessKey Secret"
ALIYUN_SIGN_NAME = "你的短信签名"
ALIYUN_TEMPLATE_CODE = "你的短信模板CODE"

client = AcsClient(
    ALIYUN_ACCESS_KEY_ID,
    ALIYUN_ACCESS_KEY_SECRET,
    "cn-hangzhou"
)

def send_ali_sms(phone: str, code: str):
    req = CommonRequest()
    req.set_domain("dysmsapi.aliyuncs.com")
    req.set_version("2017-05-25")
    req.set_action_name("SendSms")
    req.add_query_param("PhoneNumbers", phone)
    req.add_query_param("SignName", ALIYUN_SIGN_NAME)
    req.add_query_param("TemplateCode", ALIYUN_TEMPLATE_CODE)
    req.add_query_param("TemplateParam", f'{{"code":"{code}"}}')
    client.do_action_with_exception(req)

# ====================== 短信验证码临时存储（内存） ======================
sms_code_cache = {}

# ====================== 模型 ======================
class Item(BaseModel):
    title: str
    price: float
    description: str = None
    category: str = None
    trade_location: str = None
    seller_contact: str = None
    seller_id: int = None

class User(BaseModel):
    username: str
    password: str
    school: str = None
    student_id: str = None
    phone: str = None

# ====================== 永久保存：文件数据库 ======================
DB_FILE = os.path.join(os.path.dirname(__file__), "data.json")

if not os.path.exists(DB_FILE):
    initial_data = {
        "users": [
            {"id": 1, "username": "test", "password": "123456", "school": "校园大学", "student_id": "2025001", "phone": "", "avatar": "https://via.placeholder.com/80"}
        ],
        "items": [
            {
                "id": 1,
                "title": "二手教材",
                "price": 20.0,
                "description": "几乎全新",
                "category": "书籍",
                "trade_location": "图书馆",
                "seller_contact": "微信：campus2025  电话：13800138000",
                "seller_id": 1
            }
        ]
    }
    with open(DB_FILE, "w", encoding="utf-8") as f:
        json.dump(initial_data, f, ensure_ascii=False, indent=2)

def load_data():
    with open(DB_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

def save_data(data):
    with open(DB_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

def get_users():
    return load_data()["users"]

data = load_data()
users_db = data["users"]
fake_db = data["items"]

# ====================== 商品接口 ======================
@app.get("/api/items", response_model=List[dict])
def get_items():
    return fake_db

@app.get("/api/items/{item_id}")
def get_item(item_id: int):
    for item in fake_db:
        if item["id"] == item_id:
            return item
    raise HTTPException(status_code=404, detail="商品不存在")

@app.post("/api/items")
def create_item(item: Item):
    new_id = max([i["id"] for i in fake_db], default=0) + 1
    new_item = {
        "id": new_id,
        "title": item.title,
        "price": item.price,
        "description": item.description,
        "category": item.category,
        "trade_location": item.trade_location,
        "seller_contact": item.seller_contact,
        "seller_id": item.seller_id
    }
    fake_db.append(new_item)
    save_data(data)
    return new_item

@app.delete("/api/items/{item_id}/{user_id}")
def delete_item(item_id: int, user_id: int):
    global fake_db
    item = next((i for i in fake_db if i["id"] == item_id), None)
    if not item:
        raise HTTPException(status_code=404, detail="商品不存在")
    if item.get("seller_id") != user_id:
        raise HTTPException(status_code=403, detail="你只能删除自己发布的商品")
    
    fake_db = [i for i in fake_db if i["id"] != item_id]
    save_data(data)
    return {"message": "删除成功"}

# ====================== 登录注册 ======================
@app.post("/api/login")
def login(user: User):
    current_users = load_data()["users"]
    for u in current_users:
        if u["username"] == user.username and u["password"] == user.password:
            return {
                "id": u["id"],
                "user_id": u["id"],
                "username": u["username"],
                "school": u.get("school", ""),
                "avatar": u.get("avatar", "https://via.placeholder.com/80")
            }
    raise HTTPException(status_code=400, detail="用户名或密码错误")

@app.post("/api/register")
def register(user: User):
    current_users = load_data()["users"]
    for u in current_users:
        if u["username"] == user.username:
            raise HTTPException(status_code=400, detail="用户名已存在，请直接登录")
    
    new_id = max([u["id"] for u in current_users], default=0) + 1
    new_user = {
        "id": new_id,
        "username": user.username,
        "password": user.password,
        "school": user.school,
        "student_id": user.student_id,
        "phone": user.phone,
        "avatar": "https://via.placeholder.com/80"
    }
    data = load_data()
    data["users"].append(new_user)
    save_data(data)
    return {"message": "注册成功", "user_id": new_id}

# ====================== ✅ 短信登录（优化手机号自动去除+86） ======================
@app.post("/api/send-code")
def send_code(data: dict = Body(...)):
    phone = data.get("phone")
    # 自动剔除前端带的+86前缀
    if phone.startswith("+86"):
        phone = phone[3:]
    if not phone or len(phone) != 11:
        raise HTTPException(status_code=400, detail="手机号格式错误")
    
    code = f"{random.randint(100000, 999999)}"
    sms_code_cache[phone] = code

    try:
        send_ali_sms(phone, code)
        print(f"✅ 短信已发送 | 手机号: {phone} | 验证码: {code}")
        return {"msg": "验证码已发送到你的手机"}
    except Exception as e:
        print(f"❌ 发送失败: {str(e)}")
        raise HTTPException(status_code=500, detail="验证码发送失败")

@app.post("/api/sms-login")
def sms_login(data: dict = Body(...)):
    phone = data.get("phone")
    code = data.get("code")
    # 自动剔除前端带的+86前缀
    if phone.startswith("+86"):
        phone = phone[3:]
    if not phone or not code:
        raise HTTPException(status_code=400, detail="参数错误")
    if sms_code_cache.get(phone) != code:
        raise HTTPException(status_code=400, detail="验证码错误或已过期")

    user_data = load_data()
    user = None
    for u in user_data["users"]:
        if u.get("phone") == phone:
            user = u
            break

    if not user:
        raise HTTPException(status_code=400, detail="该手机号未注册")

    sms_code_cache.pop(phone, None)
    return {
        "id": user["id"],
        "user_id": user["id"],
        "username": user["username"],
        "school": user.get("school", ""),
        "avatar": user.get("avatar", "https://via.placeholder.com/80")
    }

# ====================== 其他功能接口 ======================
@app.post("/api/user/avatar")
def update_user_avatar(body: dict):
    user_id = body.get("user_id")
    avatar = body.get("avatar")
    if not user_id or not avatar:
        raise HTTPException(status_code=400, detail="缺少参数")
    data = load_data()
    users = data["users"]
    for u in users:
        if u["id"] == user_id:
            u["avatar"] = avatar
            save_data(data)
            return {"success": True, "message": "头像更新成功"}
    raise HTTPException(status_code=404, detail="用户不存在")

@app.get("/api/user/info/{user_id}")
def get_user_info(user_id: int):
    data = load_data()
    users = data["users"]
    for u in users:
        if u["id"] == user_id:
            return {
                "id": u["id"],
                "username": u["username"],
                "school": u.get("school", ""),
                "avatar": u.get("avatar", "https://via.placeholder.com/80")
            }
    raise HTTPException(status_code=404, detail="用户不存在")

@app.get("/api/my-items/{user_id}")
def get_my_items(user_id: int):
    my_items = [i for i in fake_db if i.get("seller_id") == user_id]
    return my_items

@app.get("/")
def home():
    return {"message": "校园二手市场后端（真实短信版）运行成功！"}