"""Add carts, cart_items, wishlists tables

Revision ID: d7e8f9a0b1c2
Revises: c3f1a2b4d5e6
Create Date: 2026-04-22
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect

revision = 'd7e8f9a0b1c2'
down_revision = 'c3f1a2b4d5e6'
branch_labels = None
depends_on = None


def _table_exists(name: str) -> bool:
    conn = op.get_bind()
    return name in inspect(conn).get_table_names()


def upgrade() -> None:
    if not _table_exists('carts'):
        op.create_table(
            'carts',
            sa.Column('id', sa.Integer(), primary_key=True),
            sa.Column('user_id', sa.Integer(), sa.ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
            sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        )
        op.create_index('ix_carts_id', 'carts', ['id'])

    if not _table_exists('cart_items'):
        op.create_table(
            'cart_items',
            sa.Column('id', sa.Integer(), primary_key=True),
            sa.Column('cart_id', sa.Integer(), sa.ForeignKey('carts.id', ondelete='CASCADE'), nullable=False),
            sa.Column('product_id', sa.Integer(), sa.ForeignKey('products.id', ondelete='CASCADE'), nullable=False),
            sa.Column('quantity', sa.Integer(), nullable=False, server_default='1'),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
            sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
            sa.UniqueConstraint('cart_id', 'product_id', name='_cart_product_uc'),
        )
        op.create_index('ix_cart_items_id', 'cart_items', ['id'])

    if not _table_exists('wishlists'):
        op.create_table(
            'wishlists',
            sa.Column('id', sa.Integer(), primary_key=True),
            sa.Column('user_id', sa.Integer(), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
            sa.Column('product_id', sa.Integer(), sa.ForeignKey('products.id', ondelete='CASCADE'), nullable=False),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
            sa.UniqueConstraint('user_id', 'product_id', name='_user_product_uc'),
        )
        op.create_index('ix_wishlists_id', 'wishlists', ['id'])


def downgrade() -> None:
    if _table_exists('wishlists'):
        op.drop_table('wishlists')
    if _table_exists('cart_items'):
        op.drop_table('cart_items')
    if _table_exists('carts'):
        op.drop_table('carts')
