from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from sqlalchemy.exc import IntegrityError
from app.models.cart import Wishlist
from app.models.product import Product
from typing import List

async def get_wishlist(db: AsyncSession, user_id: int) -> List[Wishlist]:
    result = await db.execute(
        select(Wishlist)
        .options(selectinload(Wishlist.product).selectinload(Product.images), selectinload(Wishlist.product).selectinload(Product.category))
        .filter(Wishlist.user_id == user_id)
        .order_by(Wishlist.created_at.desc())
    )
    return result.scalars().all()

async def add_to_wishlist(db: AsyncSession, user_id: int, product_id: int) -> Wishlist:
    # Verify product exists
    result_product = await db.execute(select(Product).filter(Product.id == product_id))
    if not result_product.scalars().first():
        raise HTTPException(status_code=404, detail="Product not found")
        
    # Check if already in wishlist
    result = await db.execute(
        select(Wishlist).filter(Wishlist.user_id == user_id, Wishlist.product_id == product_id)
    )
    existing = result.scalars().first()
    
    if existing:
        return existing
        
    wishlist_item = Wishlist(user_id=user_id, product_id=product_id)
    db.add(wishlist_item)
    
    try:
        await db.commit()
        await db.refresh(wishlist_item)
        
        # Load relationships
        result = await db.execute(
            select(Wishlist)
            .options(selectinload(Wishlist.product).selectinload(Product.images), selectinload(Wishlist.product).selectinload(Product.category))
            .filter(Wishlist.id == wishlist_item.id)
        )
        return result.scalars().first()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=400, detail="Could not add to wishlist")

async def remove_from_wishlist(db: AsyncSession, user_id: int, product_id: int) -> dict:
    result = await db.execute(
        select(Wishlist).filter(Wishlist.user_id == user_id, Wishlist.product_id == product_id)
    )
    item = result.scalars().first()
    
    if not item:
        raise HTTPException(status_code=404, detail="Item not in wishlist")
        
    await db.delete(item)
    await db.commit()
    return {"detail": "Removed from wishlist"}
