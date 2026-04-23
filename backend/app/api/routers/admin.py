from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.api.deps import get_db, require_admin
from app.models.user import User
from app.schemas.product import (
    ProductCreate, ProductUpdate, ProductResponse,
    CategoryCreate, CategoryResponse
)
from app.schemas.order import OrderResponse, OrderStatusUpdate, AnalyticsResponse
from app.services import product_service, order_service

router = APIRouter()


# ── Categories ─────────────────────────────────────────────
@router.post("/categories", response_model=CategoryResponse, status_code=201)
async def create_category(
    data: CategoryCreate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """Create a new product category (admin only)."""
    return await product_service.create_category(db, data.name, data.slug, data.parent_id)


@router.get("/categories", response_model=List[CategoryResponse])
async def list_categories(
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """List all categories (admin only)."""
    return await product_service.get_all_categories(db)


# ── Products ───────────────────────────────────────────────
@router.post("/products", response_model=ProductResponse, status_code=201)
async def create_product(
    data: ProductCreate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """
    Create a product with ImgBB image URLs.

    - Prices must be in **paise** (₹1 = 100 paise). Example: ₹299 → 29900
    - `image_urls`: list of ImgBB **direct** links (https://i.ibb.co/...)
    - `slug`: URL-friendly unique identifier e.g. "fake-sushi-prop"
    """
    return await product_service.create_product(db, data)


@router.get("/products", response_model=List[ProductResponse])
async def list_all_products(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """List ALL products including inactive ones (admin only)."""
    return await product_service.get_products(db, skip=skip, limit=limit, active_only=False)


@router.put("/products/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: int,
    data: ProductUpdate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """
    Update a product. Only fields you send will be changed.

    - Send `image_urls` to **replace all** existing images.
    - Omit `image_urls` to keep existing images unchanged.
    """
    return await product_service.update_product(db, product_id, data)


@router.delete("/products/{product_id}")
async def delete_product(
    product_id: int,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """Permanently delete a product and all its images (admin only)."""
    return await product_service.delete_product(db, product_id)


# ── Orders ─────────────────────────────────────────────────
@router.get("/orders", response_model=List[OrderResponse])
async def list_all_orders(
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """List ALL orders across all users (admin only)."""
    return await order_service.list_orders(db, user_id=0, is_admin=True)


@router.patch("/orders/{order_id}/status", response_model=OrderResponse)
async def update_order_status(
    order_id: int,
    data: OrderStatusUpdate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """Update an order's fulfilment status (admin only)."""
    return await order_service.update_order_status(db, order_id, data.status)


# ── Analytics ──────────────────────────────────────────────
@router.get("/analytics", response_model=AnalyticsResponse)
async def get_analytics(
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """Return store analytics: revenue, orders by status, top products (admin only)."""
    return await order_service.get_analytics(db)
