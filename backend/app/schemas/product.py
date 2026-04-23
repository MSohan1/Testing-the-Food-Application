from pydantic import BaseModel, HttpUrl
from typing import Optional, List
from datetime import datetime


# ── Category ──────────────────────────────────────────────
class CategoryBase(BaseModel):
    name: str
    slug: str
    parent_id: Optional[int] = None

class CategoryCreate(CategoryBase):
    pass

class CategoryResponse(CategoryBase):
    id: int
    model_config = {"from_attributes": True}


# ── Product Image ──────────────────────────────────────────
class ProductImageBase(BaseModel):
    image_url: str        # ImgBB direct link e.g. https://i.ibb.co/...
    sort_order: int = 0

class ProductImageCreate(ProductImageBase):
    pass

class ProductImageResponse(ProductImageBase):
    id: int
    product_id: int
    model_config = {"from_attributes": True}


# ── Product ────────────────────────────────────────────────
class ProductBase(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    price_paise: int          # Price in paise (₹ × 100), e.g. ₹299 = 29900
    mrp_paise: int
    gst_rate: int = 18
    hsn_code: Optional[str] = None
    stock_qty: int = 0
    is_active: bool = True
    category_id: Optional[int] = None

class ProductCreate(ProductBase):
    image_urls: List[str] = []   # List of ImgBB direct links

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    price_paise: Optional[int] = None
    mrp_paise: Optional[int] = None
    gst_rate: Optional[int] = None
    hsn_code: Optional[str] = None
    stock_qty: Optional[int] = None
    is_active: Optional[bool] = None
    category_id: Optional[int] = None
    image_urls: Optional[List[str]] = None   # Replaces all images if provided

class ProductResponse(ProductBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    images: List[ProductImageResponse] = []
    category: Optional[CategoryResponse] = None

    model_config = {"from_attributes": True}
