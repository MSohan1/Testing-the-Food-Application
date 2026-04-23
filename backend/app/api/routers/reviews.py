from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.schemas.order import ReviewCreate, ReviewResponse
from app.services import review_service

router = APIRouter()


@router.get("/products/{product_id}/reviews", response_model=List[ReviewResponse])
async def list_reviews(product_id: int, db: AsyncSession = Depends(get_db)):
    """List all reviews for a given product (public)."""
    return await review_service.list_reviews(db, product_id)


@router.post("/reviews", response_model=ReviewResponse, status_code=201)
async def add_review(
    data: ReviewCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Post a review for a product (requires login, one review per user per product)."""
    return await review_service.add_review(db, current_user.id, data)
