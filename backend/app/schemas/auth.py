
from pydantic import BaseModel, EmailStr


class InicioSesion(BaseModel):
    correo: EmailStr
    contrasena: str


class MedicoLogin(BaseModel):
    nombres: str
    apellidos: str
    correo: EmailStr


class TokenRespuesta(BaseModel):
    access_token: str
    token_type: str
    mensaje: str
    medico: MedicoLogin