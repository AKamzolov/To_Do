"""Add priority and due_date to tasks

Revision ID: e91a70694ec5
Revises: 624a8d7d335d
Create Date: 2026-12-23 22:20:46.313298

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = 'e91a70694ec5'
down_revision: Union[str, Sequence[str], None] = '624a8d7d335d'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Сначала создаём enum-тип (checkfirst=True — чтобы не упасть, если уже существует)
    priority_enum = postgresql.ENUM('low', 'medium', 'high', name='priority')
    priority_enum.create(op.get_bind(), checkfirst=True)

    # 2. Теперь добавляем колонку, используя уже существующий тип
    op.add_column('tasks', sa.Column(
        'priority',
        postgresql.ENUM('low', 'medium', 'high', name='priority', create_type=False),
        nullable=False,
        server_default='medium'
    ))
    op.add_column('tasks', sa.Column('due_date', sa.DateTime(timezone=True), nullable=True))

def downgrade() -> None:
    op.drop_column('tasks', 'due_date')
    op.drop_column('tasks', 'priority')
    # Удаляем enum-тип после удаления колонки
    postgresql.ENUM(name='priority').drop(op.get_bind(), checkfirst=True)
