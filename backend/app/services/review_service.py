from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from typing import List

from app.models.order import Review
from app.models.user import User
from app.schemas.order import ReviewCreate, ReviewResponse


async def list_reviews(db: AsyncSession, product_id: int) -> List[ReviewResponse]:
    result = await db.execute(
        select(Review)
        .options(selectinload(Review.user))
        .filter(Review.product_id == product_id)
        .order_by(Review.created_at.desc())
    )
    reviews = result.scalars().all()
    out = []
    for r in reviews:
        out.append(ReviewResponse(
            id=r.id,
            user_id=r.user_id,
            product_id=r.product_id,
            rating=r.rating,
            comment=r.comment,
            is_verified=r.is_verified,
            created_at=r.created_at,
            user_name=r.user.name if r.user else "User",
        ))
    return out


async def add_review(db: AsyncSession, user_id: int, data: ReviewCreate) -> ReviewResponse:
    # One review per user per product
    existing = await db.execute(
        select(Review).filter(Review.user_id == user_id, Review.product_id == data.product_id)
    )
    if existing.scalars().first():
        raise HTTPException(status_code=400, detail="You have already reviewed this product")

    if not (1 <= data.rating <= 5):
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")

    review = Review(
        user_id=user_id,
        product_id=data.product_id,
        rating=data.rating,
        comment=data.comment,
        is_verified=True,
    )
    db.add(review)
    await db.commit()
    await db.refresh(review)

    user_result = await db.execute(select(User).filter(User.id == user_id))
    user = user_result.scalars().first()

    return ReviewResponse(
        id=review.id,
        user_id=review.user_id,
        product_id=review.product_id,
        rating=review.rating,
        comment=review.comment,
        is_verified=review.is_verified,
        created_at=review.created_at,
        user_name=user.name if user else "User",
    )
