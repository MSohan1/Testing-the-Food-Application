from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.schemas.wishlist import WishlistResponse
from app.services import wishlist_service

router = APIRouter()

@router.get("", response_model=List[WishlistResponse])
async def get_wishlist(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get the current user's wishlist"""
    return await wishlist_service.get_wishlist(db, current_user.id)

@router.post("/{product_id}", response_model=WishlistResponse)
async def add_to_wishlist(
    product_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Add a product to the wishlist"""
    return await wishlist_service.add_to_wishlist(db, current_user.id, product_id)

@router.delete("/{product_id}")
async def remove_from_wishlist(
    product_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Remove a product from the wishlist"""
    return await wishlist_service.remove_from_wishlist(db, current_user.id, product_id)
