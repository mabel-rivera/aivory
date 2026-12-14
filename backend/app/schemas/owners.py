from pydantic import BaseModel, ConfigDict, Field


class OwnerRespuesta(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    tipo_identificacion: str
    numero_identificacion: str
    nombres: str
    apellidos: str
    direccion: str
    telefono: str
    profesion: str | None = None
    
    # Datos básicos de cada mascota asociada al propietario
class MascotaPropietarioRespuesta(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_mascota: int
    nombre: str
    especie: str
    raza: str | None = None
    sexo: str


# Respuesta completa del propietario con sus mascotas
class OwnerConMascotasRespuesta(OwnerRespuesta):
    mascotas: list[MascotaPropietarioRespuesta] = Field(default_factory=list)