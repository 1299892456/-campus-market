from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas
from app.database import get_db

router = APIRouter(prefix="/items", tags=["items"])

# 获取商品列表（支持搜索 + 分类筛选）
@router.get("/", response_model=list[schemas.Item])
def read_items(
    title: str = None,
    category: str = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    query = db.query(models.Item)
    
    # 搜索标题
    if title:
        query = query.filter(models.Item.title.contains(title))
    
    # 分类筛选
    if category:
        query = query.filter(models.Item.category == category)
    
    items = query.offset(skip).limit(limit).all()
    return items

# 获取单个商品详情
@router.get("/{item_id}", response_model=schemas.Item)
def read_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(models.Item).filter(models.Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="商品不存在")
    return item

# 发布商品（绑定当前登录用户）
@router.post("/", response_model=schemas.Item)
def create_item(item: schemas.ItemCreate, db: Session = Depends(get_db)):
    db_item = models.Item(**item.dict())
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item

# 修改商品（只能修改自己的）
@router.put("/{item_id}", response_model=schemas.Item)
def update_item(
    item_id: int,
    item_data: schemas.ItemCreate,
    db: Session = Depends(get_db)
):
    item = db.query(models.Item).filter(models.Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="商品不存在")

    # 更新商品信息
    for key, value in item_data.dict().items():
        setattr(item, key, value)
    
    db.commit()
    db.refresh(item)
    return item

# 删除商品（只能删除自己的）
@router.delete("/{item_id}")
def delete_item(item_id: int, user_id: int, db: Session = Depends(get_db)):
    item = db.query(models.Item).filter(models.Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="商品不存在")
    
    # 权限校验：只能删除自己的商品
    if item.seller_id != user_id:
        raise HTTPException(status_code=403, detail="你不能删除他人商品")

    db.delete(item)
    db.commit()
    return {"message": "删除成功"}

# 获取我的发布（卖家中心）
@router.get("/my/{user_id}", response_model=list[schemas.Item])
def get_my_items(user_id: int, db: Session = Depends(get_db)):
    items = db.query(models.Item).filter(models.Item.seller_id == user_id).all()
    return items