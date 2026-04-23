from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.api.deps import get_db
from app.schemas.product import ProductResponse, CategoryResponse
from app.services import product_service

router = APIRouter()


@router.get("/categories", response_model=List[CategoryResponse])
async def list_categories(db: AsyncSession = Depends(get_db)):
    """List all product categories (public)."""
    return await product_service.get_all_categories(db)


@router.get("", response_model=List[ProductResponse])
async def list_products(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """List all active products (public)."""
    return await product_service.get_products(db, skip=skip, limit=limit, active_only=True)


@router.get("/{slug}", response_model=ProductResponse)
async def get_product(slug: str, db: AsyncSession = Depends(get_db)):
    """Get a single product by its slug (public)."""
    return await product_service.get_product_by_slug(db, slug)
