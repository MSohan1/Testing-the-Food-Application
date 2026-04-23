from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.models.order import Address
from app.schemas.order import AddressCreate, AddressResponse

router = APIRouter()


@router.get("", response_model=List[AddressResponse])
async def list_addresses(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all saved addresses for the current user."""
    result = await db.execute(
        select(Address)
        .filter(Address.user_id == current_user.id)
        .order_by(Address.is_default.desc(), Address.created_at.desc())
    )
    return result.scalars().all()


@router.post("", response_model=AddressResponse, status_code=201)
async def create_address(
    data: AddressCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Save a new shipping address for the current user."""
    # Check if this is first address → set as default
    count_result = await db.execute(
        select(Address).filter(Address.user_id == current_user.id)
    )
    existing = count_result.scalars().all()
    is_default = len(existing) == 0

    address = Address(
        user_id=current_user.id,
        name=data.name,
        phone=data.phone,
        line1=data.line1,
        line2=data.line2,
        city=data.city,
        state=data.state,
        pincode=data.pincode,
        is_default=is_default,
    )
    db.add(address)
    await db.commit()
    await db.refresh(address)
    return address
