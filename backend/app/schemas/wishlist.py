from pydantic import BaseModel
from datetime import datetime
from app.schemas.product import ProductResponse

class WishlistResponse(BaseModel):
    id: int
    user_id: int
    product_id: int
    product: ProductResponse
    created_at: datetime

    model_config = {"from_attributes": True}
