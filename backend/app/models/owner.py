
from datetime import datetime

from sqlalchemy import String, Integer, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base


class Owner(Base):
    __tablename__ = "propietarios"

    id_propietario: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    nombres: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    apellidos: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    direccion: Mapped[str] = mapped_column(
        String(200),
        nullable=False
    )

    telefono: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    profesion: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    fecha_creacion: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    mascotas: Mapped[list["Pet"]] = relationship(
        "Pet",
        back_populates="propietario"
    )
