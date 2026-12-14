
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from .database import engine

# Importar los modelos para registrar sus clases en SQLAlchemy
from .models.users import Medico
from .models.owner import Owner
from .models.pet import Pet

# Importar los routers
from .routers.auth import router as auth_router
from .routers.pets_register import router as pets_router
from .routers import owners


# Crear la aplicación FastAPI
app = FastAPI(
    title="Aivory API",
    description="Backend de la plataforma de gestión clínica veterinaria",
    version="1.0.0"
)


# Configuración CORS para permitir la comunicación con React
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Directorio donde se almacenarán las fotografías
DIRECTORIO_UPLOADS = Path(__file__).resolve().parents[1] / "uploads"

DIRECTORIO_UPLOADS.mkdir(
    parents=True,
    exist_ok=True
)


# Permitir consultar las fotografías desde el navegador
app.mount(
    "/uploads",
    StaticFiles(directory=str(DIRECTORIO_UPLOADS)),
    name="uploads"
)


# Registrar las rutas
app.include_router(auth_router)
app.include_router(pets_router)
app.include_router(owners.router)


# Ruta principal
@app.get("/")
def inicio():
    return {
        "mensaje": "Bienvenido al backend de Aivory"
    }


# Comprobar el estado del servidor
@app.get("/estado")
def estado():
    return {
        "estado": "Funcionando correctamente"
    }


# Comprobar la conexión con PostgreSQL
@app.get("/db-check")
def comprobar_conexion():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "base_de_datos": "Conexión exitosa",
            "mensaje": "FastAPI se comunica correctamente con PostgreSQL"
        }

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="No fue posible conectar con PostgreSQL"
        )
