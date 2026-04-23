from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.schemas.order import OrderCreate, OrderResponse
from app.services import order_service

router = APIRouter()


@router.post("", response_model=OrderResponse, status_code=201)
async def create_order(
    data: OrderCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Place an order.
    - Validates stock, computes GST + shipping server-side.
    - Decrements stock atomically.
    - Returns order with status=paid (payment simulated).
    """
    return await order_service.create_order(db, current_user.id, data)


@router.get("", response_model=List[OrderResponse])
async def list_orders(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all orders for the current user."""
    return await order_service.list_orders(db, current_user.id, is_admin=False)


@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a single order by ID (user must own the order)."""
    return await order_service.get_order(db, order_id, current_user.id, is_admin=False)
