
from datetime import date
from decimal import Decimal

from pydantic import BaseModel, ConfigDict

from .owners import OwnerRespuesta


class PetRespuesta(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_mascota: int
    nombre: str
    especie: str
    raza: str | None = None
    sexo: str
    fecha_nacimiento: date | None = None
    peso: Decimal | None = None
    caracteristicas: str | None = None
    fecha_ingreso: date
    imagen: str | None = None

    propietario: OwnerRespuesta
