from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routers import auth, products, admin, cart, wishlist, orders, addresses, reviews
from app.core.config import settings

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Food Props E-commerce API — FastAPI + Neon Postgres",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS — allow any origin in dev; tighten in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ────────────────────────────────────────────────
app.include_router(auth.router,     prefix="/api/auth",     tags=["Auth"])
app.include_router(products.router, prefix="/api/products", tags=["Products (Public)"])
app.include_router(admin.router,    prefix="/api/admin",    tags=["Admin"])
app.include_router(cart.router,     prefix="/api/cart",     tags=["Cart"])
app.include_router(wishlist.router, prefix="/api/wishlist", tags=["Wishlist"])


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "ok", "project": settings.PROJECT_NAME}
