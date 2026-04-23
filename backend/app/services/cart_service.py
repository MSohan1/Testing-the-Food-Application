from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from sqlalchemy.exc import IntegrityError
from app.models.cart import Cart, CartItem
from app.models.product import Product
from app.schemas.cart import CartItemCreate, CartItemUpdate
from typing import Optional

async def get_or_create_cart(db: AsyncSession, user_id: int) -> Cart:
    result = await db.execute(
        select(Cart).options(selectinload(Cart.items).selectinload(CartItem.product).selectinload(Product.images), selectinload(Cart.items).selectinload(CartItem.product).selectinload(Product.category)).filter(Cart.user_id == user_id)
    )
    cart = result.scalars().first()
    if not cart:
        cart = Cart(user_id=user_id)
        db.add(cart)
        await db.commit()
        await db.refresh(cart)
        # Fetch again to load relationships properly
        result = await db.execute(
            select(Cart).options(selectinload(Cart.items).selectinload(CartItem.product).selectinload(Product.images), selectinload(Cart.items).selectinload(CartItem.product).selectinload(Product.category)).filter(Cart.id == cart.id)
        )
        cart = result.scalars().first()
    return cart

async def add_item_to_cart(db: AsyncSession, user_id: int, item_data: CartItemCreate) -> Cart:
    cart = await get_or_create_cart(db, user_id)
    
    # Check if item exists
    result = await db.execute(
        select(CartItem).filter(CartItem.cart_id == cart.id, CartItem.product_id == item_data.product_id)
    )
    existing_item = result.scalars().first()
    
    if existing_item:
        existing_item.quantity += item_data.quantity
    else:
        new_item = CartItem(cart_id=cart.id, product_id=item_data.product_id, quantity=item_data.quantity)
        db.add(new_item)
        
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=400, detail="Invalid product ID or constraint violation")
        
    return await get_or_create_cart(db, user_id)

async def update_cart_item(db: AsyncSession, user_id: int, item_id: int, item_data: CartItemUpdate) -> Cart:
    cart = await get_or_create_cart(db, user_id)
    
    result = await db.execute(
        select(CartItem).filter(CartItem.id == item_id, CartItem.cart_id == cart.id)
    )
    item = result.scalars().first()
    
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
        
    if item_data.quantity <= 0:
        await db.delete(item)
    else:
        item.quantity = item_data.quantity
        
    await db.commit()
    return await get_or_create_cart(db, user_id)

async def remove_cart_item(db: AsyncSession, user_id: int, item_id: int) -> Cart:
    cart = await get_or_create_cart(db, user_id)
    
    result = await db.execute(
        select(CartItem).filter(CartItem.id == item_id, CartItem.cart_id == cart.id)
    )
    item = result.scalars().first()
    
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
        
    await db.delete(item)
    await db.commit()
    return await get_or_create_cart(db, user_id)

async def clear_cart(db: AsyncSession, user_id: int) -> Cart:
    cart = await get_or_create_cart(db, user_id)
    
    # Delete all items
    for item in cart.items:
        await db.delete(item)
        
    await db.commit()
    return await get_or_create_cart(db, user_id)
