from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.models.product import Product, ProductImage, Category
from app.schemas.product import ProductCreate, ProductUpdate
from typing import List, Optional


# ── Category ──────────────────────────────────────────────
async def create_category(db: AsyncSession, name: str, slug: str, parent_id: Optional[int] = None) -> Category:
    existing = await db.execute(select(Category).filter(Category.slug == slug))
    if existing.scalars().first():
        raise HTTPException(status_code=400, detail="Category slug already exists")
    cat = Category(name=name, slug=slug, parent_id=parent_id)
    db.add(cat)
    await db.commit()
    await db.refresh(cat)
    return cat

async def get_all_categories(db: AsyncSession) -> List[Category]:
    result = await db.execute(select(Category))
    return result.scalars().all()


# ── Product helpers ────────────────────────────────────────
async def _get_product_with_images(db: AsyncSession, product_id: int) -> Product:
    result = await db.execute(
        select(Product)
        .options(selectinload(Product.images), selectinload(Product.category))
        .filter(Product.id == product_id)
    )
    product = result.scalars().first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


# ── Create ─────────────────────────────────────────────────
async def create_product(db: AsyncSession, data: ProductCreate) -> Product:
    # Check slug uniqueness
    existing = await db.execute(select(Product).filter(Product.slug == data.slug))
    if existing.scalars().first():
        raise HTTPException(status_code=400, detail="Product slug already exists")

    product = Product(
        name=data.name,
        slug=data.slug,
        description=data.description,
        price_paise=data.price_paise,
        mrp_paise=data.mrp_paise,
        gst_rate=data.gst_rate,
        hsn_code=data.hsn_code,
        stock_qty=data.stock_qty,
        is_active=data.is_active,
        category_id=data.category_id,
    )
    db.add(product)
    await db.flush()  # get product.id without committing

    # Save image URLs
    for i, url in enumerate(data.image_urls):
        db.add(ProductImage(product_id=product.id, image_url=url, sort_order=i))

    await db.commit()
    return await _get_product_with_images(db, product.id)


# ── Read ───────────────────────────────────────────────────
async def get_products(db: AsyncSession, skip: int = 0, limit: int = 100, active_only: bool = True) -> List[Product]:
    query = select(Product).options(selectinload(Product.images), selectinload(Product.category))
    if active_only:
        query = query.filter(Product.is_active == True)
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()

async def get_product_by_slug(db: AsyncSession, slug: str) -> Product:
    result = await db.execute(
        select(Product)
        .options(selectinload(Product.images), selectinload(Product.category))
        .filter(Product.slug == slug)
    )
    product = result.scalars().first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


# ── Update ─────────────────────────────────────────────────
async def update_product(db: AsyncSession, product_id: int, data: ProductUpdate) -> Product:
    product = await _get_product_with_images(db, product_id)

    update_fields = data.model_dump(exclude_unset=True, exclude={"image_urls"})
    for field, value in update_fields.items():
        setattr(product, field, value)

    # Replace images if provided
    if data.image_urls is not None:
        # Delete old images
        for img in product.images:
            await db.delete(img)
        await db.flush()
        # Add new images
        for i, url in enumerate(data.image_urls):
            db.add(ProductImage(product_id=product.id, image_url=url, sort_order=i))

    await db.commit()
    return await _get_product_with_images(db, product.id)


# ── Delete ─────────────────────────────────────────────────
async def delete_product(db: AsyncSession, product_id: int) -> dict:
    product = await _get_product_with_images(db, product_id)
    await db.delete(product)
    await db.commit()
    return {"detail": "Product deleted successfully"}
