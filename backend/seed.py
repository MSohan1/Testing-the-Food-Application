"""
End-to-end seed script:
1. Register admin user (propstudio_admin@test.in)
2. Promote them to role='admin' via DB
3. Create categories (Bakery, Sushi, Vegetables, Grains & Bread)
4. Create 12 products with ImgBB placeholder images
"""
import asyncio
import os
import sys

# Add project root to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

# Load environment
from dotenv import load_dotenv
load_dotenv(".env")

db_url = os.getenv("DATABASE_URL", "")
if db_url.startswith("postgresql://"):
    db_url = db_url.replace("postgresql://", "postgresql+asyncpg://", 1)

engine = create_async_engine(db_url, echo=False, pool_pre_ping=True, pool_recycle=300)
Session = async_sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

from app.models.user import User
from app.models.product import Category, Product, ProductImage
from app.core.security import get_password_hash

ADMIN_EMAIL = "admin@propstudio.in"
ADMIN_PASSWORD = "Admin1234"
ADMIN_NAME = "PropStudio Admin"

CATEGORIES = [
    {"name": "Bakery Props", "slug": "bakery"},
    {"name": "Sushi & Japanese", "slug": "sushi"},
    {"name": "Vegetables", "slug": "vegetables"},
    {"name": "Grains & Bread", "slug": "grains-bread"},
]

# All prices in paise (₹1 = 100 paise). Images: Unsplash free-to-use food photography.
PRODUCTS = [
    {
        "name": "Realistic Croissant Prop",
        "slug": "realistic-croissant-prop",
        "description": "Premium silicone croissant prop, indistinguishable from the real thing. Perfect for bakery shoots, café setups, and food styling boards.",
        "price_paise": 189900,
        "mrp_paise": 249900,
        "gst_rate": 18,
        "hsn_code": "3926",
        "stock_qty": 24,
        "category_slug": "bakery",
        "images": ["https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600"],
    },
    {
        "name": "Fake Sourdough Loaf",
        "slug": "fake-sourdough-loaf",
        "description": "Hand-painted polyurethane sourdough loaf with realistic crust texture and scoring marks. Durable for repeated shoots.",
        "price_paise": 229900,
        "mrp_paise": 299900,
        "gst_rate": 18,
        "hsn_code": "3926",
        "stock_qty": 18,
        "category_slug": "grains-bread",
        "images": ["https://images.unsplash.com/photo-1588776814546-1ffbb9f89d28?w=600"],
    },
    {
        "name": "Sushi Nigiri Set (8 pcs)",
        "slug": "sushi-nigiri-set-8pcs",
        "description": "Set of 8 hand-crafted silicone nigiri pieces — salmon, tuna, ebi, and tamago. UV-resistant, food-safe coating.",
        "price_paise": 349900,
        "mrp_paise": 449900,
        "gst_rate": 18,
        "hsn_code": "3926",
        "stock_qty": 12,
        "category_slug": "sushi",
        "images": ["https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=600"],
    },
    {
        "name": "Maki Roll Display Set",
        "slug": "maki-roll-display-set",
        "description": "6 maki rolls with realistic seaweed and rice textures. Includes display tray. Great for menu boards and food photography.",
        "price_paise": 289900,
        "mrp_paise": 359900,
        "gst_rate": 18,
        "hsn_code": "3926",
        "stock_qty": 15,
        "category_slug": "sushi",
        "images": ["https://images.unsplash.com/photo-1553621042-f6e147245754?w=600"],
    },
    {
        "name": "Artisan Baguette Prop",
        "slug": "artisan-baguette-prop",
        "description": "60cm long polyurethane baguette with realistic crust detailing and golden-brown finish. Ideal for French bakery aesthetics.",
        "price_paise": 149900,
        "mrp_paise": 199900,
        "gst_rate": 18,
        "hsn_code": "3926",
        "stock_qty": 30,
        "category_slug": "grains-bread",
        "images": ["https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=600"],
    },
    {
        "name": "Croissant Basket Bundle",
        "slug": "croissant-basket-bundle",
        "description": "Set of 5 assorted pastry props — croissants, pain au chocolat, and almond tart — with a rustic wicker basket.",
        "price_paise": 479900,
        "mrp_paise": 599900,
        "gst_rate": 18,
        "hsn_code": "3926",
        "stock_qty": 8,
        "category_slug": "bakery",
        "images": ["https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600"],
    },
    {
        "name": "Fresh Vegetables Bundle",
        "slug": "fresh-vegetables-bundle",
        "description": "Assorted silicone vegetable props — carrots, capsicum, broccoli, and tomatoes. Colour-fast and wipe-clean surface.",
        "price_paise": 319900,
        "mrp_paise": 399900,
        "gst_rate": 18,
        "hsn_code": "3926",
        "stock_qty": 20,
        "category_slug": "vegetables",
        "images": ["https://images.unsplash.com/photo-1542838132-92c53300491e?w=600"],
    },
    {
        "name": "Rainbow Bell Peppers Set",
        "slug": "rainbow-bell-peppers-set",
        "description": "3-piece bell pepper set in red, yellow, and green. Weighted polyurethane construction for natural positioning in shots.",
        "price_paise": 189900,
        "mrp_paise": 229900,
        "gst_rate": 18,
        "hsn_code": "3926",
        "stock_qty": 25,
        "category_slug": "vegetables",
        "images": ["https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=600"],
    },
    {
        "name": "Dragon Roll Platter",
        "slug": "dragon-roll-platter",
        "description": "A full dragon roll display piece on a slate board — avocado-topped, tobiko-dotted. Statement prop for Japanese restaurant shoots.",
        "price_paise": 459900,
        "mrp_paise": 549900,
        "gst_rate": 18,
        "hsn_code": "3926",
        "stock_qty": 6,
        "category_slug": "sushi",
        "images": ["https://images.unsplash.com/photo-1632931822624-ec38ec25e6b0?w=600"],
    },
    {
        "name": "Whole Wheat Boule",
        "slug": "whole-wheat-boule",
        "description": "Rustic whole-wheat round loaf prop with deep scoring pattern. Earthy brown finish, hollow interior for reduced weight.",
        "price_paise": 209900,
        "mrp_paise": 259900,
        "gst_rate": 18,
        "hsn_code": "3926",
        "stock_qty": 22,
        "category_slug": "grains-bread",
        "images": ["https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=600"],
    },
    {
        "name": "Macaroon Tower Set",
        "slug": "macaroon-tower-set",
        "description": "12-piece assorted macaroon prop set in pastel colours — lavender, rose, pistachio, and lemon. Includes tiered display stand.",
        "price_paise": 399900,
        "mrp_paise": 499900,
        "gst_rate": 18,
        "hsn_code": "3926",
        "stock_qty": 10,
        "category_slug": "bakery",
        "images": ["https://images.unsplash.com/photo-1569864358642-9d1684040f43?w=600"],
    },
    {
        "name": "Organic Tomato Cluster",
        "slug": "organic-tomato-cluster",
        "description": "Vine-attached cluster of 5 cherry tomatoes in a deep-red, ultra-realistic finish. Great for Italian food styling.",
        "price_paise": 129900,
        "mrp_paise": 169900,
        "gst_rate": 18,
        "hsn_code": "3926",
        "stock_qty": 40,
        "category_slug": "vegetables",
        "images": ["https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600"],
    },
]


async def main():
    async with Session() as db:
        # ── 1. Create / find admin user ────────────────────────
        print("🔑 Setting up admin user...")
        result = await db.execute(select(User).filter(User.email == ADMIN_EMAIL))
        admin = result.scalars().first()

        if not admin:
            admin = User(
                name=ADMIN_NAME,
                email=ADMIN_EMAIL,
                phone="9999999999",
                password_hash=get_password_hash(ADMIN_PASSWORD),
                role="admin",
                email_verified=True,
                phone_verified=True,
            )
            db.add(admin)
            await db.commit()
            await db.refresh(admin)
            print(f"  ✅ Created admin: {ADMIN_EMAIL} / {ADMIN_PASSWORD}")
        else:
            if admin.role != "admin":
                admin.role = "admin"
                await db.commit()
            print(f"  ✅ Admin already exists (role={admin.role}): {ADMIN_EMAIL}")

        # ── 2. Create categories ───────────────────────────────
        print("\n📂 Setting up categories...")
        cat_map = {}
        for c in CATEGORIES:
            result = await db.execute(select(Category).filter(Category.slug == c["slug"]))
            cat = result.scalars().first()
            if not cat:
                cat = Category(name=c["name"], slug=c["slug"])
                db.add(cat)
                await db.flush()
                print(f"  ✅ Created: {c['name']}")
            else:
                print(f"  ⏭  Exists: {c['name']}")
            cat_map[c["slug"]] = cat.id
        await db.commit()

        # ── 3. Create products ─────────────────────────────────
        print("\n🛍  Seeding products...")
        created = 0
        skipped = 0
        for p in PRODUCTS:
            result = await db.execute(select(Product).filter(Product.slug == p["slug"]))
            existing = result.scalars().first()
            if existing:
                skipped += 1
                print(f"  ⏭  Exists: {p['name']}")
                continue

            product = Product(
                name=p["name"],
                slug=p["slug"],
                description=p["description"],
                price_paise=p["price_paise"],
                mrp_paise=p["mrp_paise"],
                gst_rate=p["gst_rate"],
                hsn_code=p["hsn_code"],
                stock_qty=p["stock_qty"],
                category_id=cat_map.get(p["category_slug"]),
                is_active=True,
            )
            db.add(product)
            await db.flush()

            for idx, url in enumerate(p["images"]):
                db.add(ProductImage(product_id=product.id, image_url=url, sort_order=idx))

            await db.commit()
            created += 1
            print(f"  ✅ Created: {p['name']}")

        print(f"\n🎉 Done! {created} products created, {skipped} skipped.")
        print(f"\n📋 Admin credentials:")
        print(f"   Email:    {ADMIN_EMAIL}")
        print(f"   Password: {ADMIN_PASSWORD}")
        print(f"\n🌐 Frontend: http://localhost:3000")
        print(f"📚 API Docs: http://localhost:8000/docs")


if __name__ == "__main__":
    asyncio.run(main())
