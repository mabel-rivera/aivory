from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import (
    String,
    Integer,
    Date,
    DateTime,
    Numeric,
    ForeignKey,
    func
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base


class Pet(Base):
    __tablename__ = "mascotas"

    id_mascota: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    nombre: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    especie: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    raza: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    sexo: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    fecha_nacimiento: Mapped[date | None] = mapped_column(
        Date,
        nullable=True
    )

    peso: Mapped[Decimal | None] = mapped_column(
        Numeric(6, 2),
        nullable=True
    )

    caracteristicas: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True
    )

    fecha_ingreso: Mapped[date] = mapped_column(
        Date,
        nullable=False
    )

    imagen: Mapped[str | None] = mapped_column(
        String(300),
        nullable=True
    )

    numero_identificacion: Mapped[str] = mapped_column(
        String(30),
        ForeignKey(
            "propietarios.numero_identificacion",
            onupdate="CASCADE",
            ondelete="RESTRICT"
        ),
        nullable=False
    )

    fecha_creacion: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    propietario: Mapped["Owner"] = relationship(
        "Owner",
        back_populates="mascotas"
    )