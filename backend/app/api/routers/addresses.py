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


@router.delete("/{address_id}", status_code=204)
async def delete_address(
    address_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a saved address."""
    from fastapi import HTTPException
    result = await db.execute(
        select(Address).filter(Address.id == address_id, Address.user_id == current_user.id)
    )
    address = result.scalars().first()
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")
    
    await db.delete(address)
    await db.commit()


@router.patch("/{address_id}/default", response_model=AddressResponse)
async def set_default_address(
    address_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Set an address as the default."""
    from fastapi import HTTPException
    
    # Verify address exists
    result = await db.execute(
        select(Address).filter(Address.id == address_id, Address.user_id == current_user.id)
    )
    target = result.scalars().first()
    if not target:
        raise HTTPException(status_code=404, detail="Address not found")
        
    # Unset existing defaults
    from sqlalchemy import update
    await db.execute(
        update(Address)
        .where(Address.user_id == current_user.id)
        .values(is_default=False)
    )
    
    # Set new default
    target.is_default = True
    await db.commit()
    await db.refresh(target)
    
    return target
