
from pydantic import BaseModel, ConfigDict


class OwnerRespuesta(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_propietario: int
    nombres: str
    apellidos: str
    direccion: str
    telefono: str
    profesion: str | None = None
