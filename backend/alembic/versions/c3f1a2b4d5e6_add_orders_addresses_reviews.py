"""
Migration: add addresses, orders, order_items, reviews tables
Revision ID: c3f1a2b4d5e6
Revises: 483b06763bef
Create Date: 2026-04-22
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect

revision = 'c3f1a2b4d5e6'
down_revision = '483b06763bef'
branch_labels = None
depends_on = None


def _table_exists(name: str) -> bool:
    conn = op.get_bind()
    insp = inspect(conn)
    return name in insp.get_table_names()


def _index_exists(name: str, table: str) -> bool:
    conn = op.get_bind()
    insp = inspect(conn)
    return any(idx['name'] == name for idx in insp.get_indexes(table))


def upgrade() -> None:
    # addresses
    if not _table_exists('addresses'):
        op.create_table(
            'addresses',
            sa.Column('id', sa.Integer(), primary_key=True),
            sa.Column('user_id', sa.Integer(), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
            sa.Column('name', sa.String(), nullable=False),
            sa.Column('phone', sa.String(), nullable=False),
            sa.Column('line1', sa.String(), nullable=False),
            sa.Column('line2', sa.String(), nullable=True),
            sa.Column('city', sa.String(), nullable=False),
            sa.Column('state', sa.String(), nullable=False),
            sa.Column('pincode', sa.String(), nullable=False),
            sa.Column('is_default', sa.Boolean(), server_default='false'),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        )
        op.create_index('ix_addresses_id', 'addresses', ['id'])
    else:
        if not _index_exists('ix_addresses_id', 'addresses'):
            op.create_index('ix_addresses_id', 'addresses', ['id'])

    # orders
    if not _table_exists('orders'):
        op.create_table(
            'orders',
            sa.Column('id', sa.Integer(), primary_key=True),
            sa.Column('user_id', sa.Integer(), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
            sa.Column('address_id', sa.Integer(), sa.ForeignKey('addresses.id'), nullable=False),
            sa.Column('subtotal_paise', sa.Integer(), nullable=False),
            sa.Column('discount_paise', sa.Integer(), server_default='0'),
            sa.Column('gst_paise', sa.Integer(), server_default='0'),
            sa.Column('shipping_paise', sa.Integer(), server_default='0'),
            sa.Column('total_paise', sa.Integer(), nullable=False),
            sa.Column('coupon_code', sa.String(), nullable=True),
            sa.Column('status', sa.String(), server_default='paid'),
            sa.Column('invoice_number', sa.String(), nullable=False, unique=True),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
            sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        )
        op.create_index('ix_orders_id', 'orders', ['id'])
        op.create_index('ix_orders_invoice_number', 'orders', ['invoice_number'])

    # order_items
    if not _table_exists('order_items'):
        op.create_table(
            'order_items',
            sa.Column('id', sa.Integer(), primary_key=True),
            sa.Column('order_id', sa.Integer(), sa.ForeignKey('orders.id', ondelete='CASCADE'), nullable=False),
            sa.Column('product_id', sa.Integer(), sa.ForeignKey('products.id'), nullable=True),
            sa.Column('product_name', sa.String(), nullable=False),
            sa.Column('product_image', sa.String(), nullable=True),
            sa.Column('quantity', sa.Integer(), nullable=False),
            sa.Column('unit_price_paise', sa.Integer(), nullable=False),
            sa.Column('gst_rate_snapshot', sa.Integer(), server_default='18'),
        )
        op.create_index('ix_order_items_id', 'order_items', ['id'])

    # reviews
    if not _table_exists('reviews'):
        op.create_table(
            'reviews',
            sa.Column('id', sa.Integer(), primary_key=True),
            sa.Column('user_id', sa.Integer(), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
            sa.Column('product_id', sa.Integer(), sa.ForeignKey('products.id', ondelete='CASCADE'), nullable=False),
            sa.Column('rating', sa.Integer(), nullable=False),
            sa.Column('comment', sa.Text(), nullable=True),
            sa.Column('is_verified', sa.Boolean(), server_default='true'),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
            sa.UniqueConstraint('user_id', 'product_id', name='_user_product_review_uc'),
        )
        op.create_index('ix_reviews_id', 'reviews', ['id'])


def downgrade() -> None:
    if _table_exists('reviews'):
        op.drop_table('reviews')
    if _table_exists('order_items'):
        op.drop_table('order_items')
    if _table_exists('orders'):
        op.drop_table('orders')
    if _table_exists('addresses'):
        op.drop_table('addresses')
