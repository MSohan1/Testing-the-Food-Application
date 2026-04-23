from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


# ── Address ────────────────────────────────────────────────
class AddressCreate(BaseModel):
    name: str
    phone: str
    line1: str
    line2: Optional[str] = None
    city: str
    state: str
    pincode: str


class AddressResponse(AddressCreate):
    id: int
    user_id: int
    is_default: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Order Items ────────────────────────────────────────────
class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int


class OrderItemResponse(BaseModel):
    id: int
    product_id: Optional[int] = None
    product_name: str
    product_image: Optional[str] = None
    quantity: int
    unit_price_paise: int
    gst_rate_snapshot: int

    model_config = {"from_attributes": True}


# ── Order ──────────────────────────────────────────────────
class OrderCreate(BaseModel):
    address_id: int
    items: List[OrderItemCreate]
    coupon_code: Optional[str] = None


class OrderResponse(BaseModel):
    id: int
    user_id: int
    address_id: int
    subtotal_paise: int
    discount_paise: int
    gst_paise: int
    shipping_paise: int
    total_paise: int
    coupon_code: Optional[str] = None
    status: str
    invoice_number: str
    created_at: datetime
    updated_at: Optional[datetime] = None
    items: List[OrderItemResponse] = []
    address: Optional[AddressResponse] = None

    model_config = {"from_attributes": True}


class OrderStatusUpdate(BaseModel):
    status: str  # pending | paid | packed | shipped | delivered | cancelled


# ── Review ─────────────────────────────────────────────────
class ReviewCreate(BaseModel):
    product_id: int
    rating: int        # 1–5
    comment: Optional[str] = None


class ReviewResponse(BaseModel):
    id: int
    user_id: int
    product_id: int
    rating: int
    comment: Optional[str] = None
    is_verified: bool
    created_at: datetime
    user_name: Optional[str] = None   # populated by service

    model_config = {"from_attributes": True}


# ── Analytics (admin) ──────────────────────────────────────
class TopProduct(BaseModel):
    product_id: int
    name: str
    count: int


class RevenueDay(BaseModel):
    date: str
    revenue_paise: int


class StatusCount(BaseModel):
    status: str
    count: int


class AnalyticsResponse(BaseModel):
    total_orders: int
    total_revenue_paise: int
    avg_order_paise: int
    pending_shipments: int
    top_products: List[TopProduct]
    revenue_by_day: List[RevenueDay]
    orders_by_status: List[StatusCount]
