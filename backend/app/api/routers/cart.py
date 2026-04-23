from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.schemas.cart import CartResponse, CartItemCreate, CartItemUpdate
from app.services import cart_service

router = APIRouter()

@router.get("", response_model=CartResponse)
async def get_cart(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get the current user's cart"""
    return await cart_service.get_or_create_cart(db, current_user.id)

@router.post("/items", response_model=CartResponse)
async def add_cart_item(
    item_data: CartItemCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Add a product to the cart"""
    return await cart_service.add_item_to_cart(db, current_user.id, item_data)

@router.patch("/items/{item_id}", response_model=CartResponse)
async def update_cart_item(
    item_id: int,
    item_data: CartItemUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update cart item quantity"""
    return await cart_service.update_cart_item(db, current_user.id, item_id, item_data)

@router.delete("/items/{item_id}", response_model=CartResponse)
async def remove_cart_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Remove an item from the cart"""
    return await cart_service.remove_cart_item(db, current_user.id, item_id)

@router.delete("", response_model=CartResponse)
async def clear_cart(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Clear all items from the cart"""
    return await cart_service.clear_cart(db, current_user.id)
