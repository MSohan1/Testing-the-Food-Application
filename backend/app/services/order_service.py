from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from datetime import datetime, timezone
from typing import List, Optional

from app.models.order import Order, OrderItem, Address
from app.models.product import Product, ProductImage
from app.schemas.order import (
    OrderCreate, OrderResponse, AnalyticsResponse,
    TopProduct, RevenueDay, StatusCount,
)

SELLER_STATE_CODE = "MH"

VALID_STATUSES = {"pending", "paid", "packed", "shipped", "delivered", "cancelled"}


def _pincode_to_state(pincode: str) -> str:
    first = int(pincode[:2])
    if 40 <= first <= 44: return "MH"
    if 11 <= first <= 13: return "DL"
    if 56 <= first <= 59: return "KA"
    if 60 <= first <= 64: return "TN"
    if 70 <= first <= 74: return "WB"
    if 50 <= first <= 53: return "TS"
    if 20 <= first <= 28: return "UP"
    if 30 <= first <= 34: return "RJ"
    if 36 <= first <= 39: return "GJ"
    return "OTHER"


def _compute_gst(lines: list, buyer_state: str) -> dict:
    subtotal = sum(l["price"] * l["qty"] for l in lines)
    gst = sum(round((l["price"] * l["qty"] * l["gst_rate"]) / 100) for l in lines)
    return {"subtotal": subtotal, "gst": gst}


def _compute_shipping(subtotal_paise: int) -> int:
    return 0 if subtotal_paise >= 200_000 else 9_900


def _make_invoice_number() -> str:
    ts = datetime.now(timezone.utc)
    return f"INV-{ts.year}-{int(ts.timestamp() * 1000) % 1_000_000:06d}"


async def _get_order_full(db: AsyncSession, order_id: int) -> Order:
    result = await db.execute(
        select(Order)
        .options(
            selectinload(Order.items),
            selectinload(Order.address),
        )
        .filter(Order.id == order_id)
    )
    order = result.scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


# ── Create Order ───────────────────────────────────────────
async def create_order(db: AsyncSession, user_id: int, data: OrderCreate) -> Order:
    # Validate address belongs to user
    addr_result = await db.execute(
        select(Address).filter(Address.id == data.address_id, Address.user_id == user_id)
    )
    address = addr_result.scalars().first()
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")

    # Load products
    product_ids = [item.product_id for item in data.items]
    prod_result = await db.execute(
        select(Product)
        .options(selectinload(Product.images))
        .filter(Product.id.in_(product_ids), Product.is_active == True)
    )
    products_map = {p.id: p for p in prod_result.scalars().all()}

    # Validate stock & build line items
    lines = []
    for item in data.items:
        product = products_map.get(item.product_id)
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
        if product.stock_qty < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for '{product.name}' (available: {product.stock_qty})"
            )
        lines.append({
            "product": product,
            "qty": item.quantity,
            "price": product.price_paise,
            "gst_rate": product.gst_rate,
        })

    # Compute totals
    buyer_state = _pincode_to_state(address.pincode)
    gst_data = _compute_gst(
        [{"price": l["price"], "qty": l["qty"], "gst_rate": l["gst_rate"]} for l in lines],
        buyer_state,
    )
    shipping_paise = _compute_shipping(gst_data["subtotal"])
    discount_paise = 0  # Coupon support can be added later
    total_paise = gst_data["subtotal"] + gst_data["gst"] + shipping_paise - discount_paise

    # Create order
    order = Order(
        user_id=user_id,
        address_id=data.address_id,
        subtotal_paise=gst_data["subtotal"],
        gst_paise=gst_data["gst"],
        shipping_paise=shipping_paise,
        discount_paise=discount_paise,
        total_paise=total_paise,
        coupon_code=data.coupon_code,
        status="paid",  # Simulated payment — mark paid immediately
        invoice_number=_make_invoice_number(),
    )
    db.add(order)
    await db.flush()  # get order.id

    # Create order items & decrement stock
    for line in lines:
        product = line["product"]
        image_url = product.images[0].image_url if product.images else None
        db.add(OrderItem(
            order_id=order.id,
            product_id=product.id,
            product_name=product.name,
            product_image=image_url,
            quantity=line["qty"],
            unit_price_paise=product.price_paise,
            gst_rate_snapshot=product.gst_rate,
        ))
        product.stock_qty -= line["qty"]

    await db.commit()
    return await _get_order_full(db, order.id)


# ── List Orders ────────────────────────────────────────────
async def list_orders(db: AsyncSession, user_id: int, is_admin: bool = False) -> List[Order]:
    query = (
        select(Order)
        .options(selectinload(Order.items), selectinload(Order.address))
        .order_by(Order.created_at.desc())
    )
    if not is_admin:
        query = query.filter(Order.user_id == user_id)
    result = await db.execute(query)
    return result.scalars().all()


# ── Get Order ──────────────────────────────────────────────
async def get_order(db: AsyncSession, order_id: int, user_id: int, is_admin: bool = False) -> Order:
    order = await _get_order_full(db, order_id)
    if not is_admin and order.user_id != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    return order


# ── Update Status ──────────────────────────────────────────
async def update_order_status(db: AsyncSession, order_id: int, new_status: str) -> Order:
    if new_status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status: {new_status}")
    order = await _get_order_full(db, order_id)
    order.status = new_status
    await db.commit()
    return await _get_order_full(db, order_id)


# ── Analytics ──────────────────────────────────────────────
async def get_analytics(db: AsyncSession) -> AnalyticsResponse:
    all_orders_result = await db.execute(
        select(Order).options(selectinload(Order.items))
    )
    all_orders = all_orders_result.scalars().all()

    total_orders = len(all_orders)
    paid_orders = [o for o in all_orders if o.status not in ("pending", "cancelled")]
    total_revenue = sum(o.total_paise for o in paid_orders)
    avg_order = round(total_revenue / len(paid_orders)) if paid_orders else 0
    pending_shipments = sum(1 for o in all_orders if o.status in ("paid", "packed"))

    # Top products
    product_counts: dict = {}
    for o in all_orders:
        for i in o.items:
            if i.product_id not in product_counts:
                product_counts[i.product_id] = {"name": i.product_name, "count": 0}
            product_counts[i.product_id]["count"] += i.quantity
    top_products = sorted(
        [TopProduct(product_id=pid, name=v["name"], count=v["count"]) for pid, v in product_counts.items()],
        key=lambda x: x.count,
        reverse=True,
    )[:5]

    # Revenue by day (last 7 days)
    from datetime import timedelta
    today = datetime.now(timezone.utc).date()
    revenue_by_day = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        day_rev = sum(
            o.total_paise for o in paid_orders
            if o.created_at.date() == day
        )
        revenue_by_day.append(RevenueDay(date=day.strftime("%m-%d"), revenue_paise=day_rev))

    # Orders by status
    statuses = ["pending", "paid", "packed", "shipped", "delivered", "cancelled"]
    orders_by_status = [
        StatusCount(status=s, count=sum(1 for o in all_orders if o.status == s))
        for s in statuses
    ]

    return AnalyticsResponse(
        total_orders=total_orders,
        total_revenue_paise=total_revenue,
        avg_order_paise=avg_order,
        pending_shipments=pending_shipments,
        top_products=top_products,
        revenue_by_day=revenue_by_day,
        orders_by_status=orders_by_status,
    )
