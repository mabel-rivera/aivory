
from datetime import date
from decimal import Decimal
from pathlib import Path
from uuid import uuid4

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile
)

from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models.owner import Owner
from ..models.pet import Pet
from ..schemas.pets import PetRespuesta


router = APIRouter(
    prefix="/pets",
    tags=["Pacientes"]
)


# Directorio de almacenamiento de fotografías
DIRECTORIO_IMAGENES = (
    Path(__file__).resolve().parents[2] / "uploads" / "mascotas"
)

DIRECTORIO_IMAGENES.mkdir(parents=True, exist_ok=True)


# Configuración de fotografías
TAMANO_MAXIMO_IMAGEN = 5 * 1024 * 1024

TIPOS_IMAGEN = {
    "image/jpeg": ".jpg",
    "image/png": ".png"
}


# Guardar y validar fotografía
async def guardar_imagen(imagen: UploadFile):

    extension = TIPOS_IMAGEN.get(imagen.content_type)

    if not extension:
        raise HTTPException(
            status_code=400,
            detail="Formato no permitido. Utiliza JPG o PNG."
        )

    contenido = await imagen.read(TAMANO_MAXIMO_IMAGEN + 1)

    if len(contenido) > TAMANO_MAXIMO_IMAGEN:
        raise HTTPException(
            status_code=400,
            detail="La imagen no puede superar los 5 MB."
        )

    nombre_archivo = f"{uuid4().hex}{extension}"

    archivo = DIRECTORIO_IMAGENES / nombre_archivo

    with archivo.open("wb") as destino:
        destino.write(contenido)

    return archivo, f"/uploads/mascotas/{nombre_archivo}"


# Eliminar una fotografía física de forma segura
def eliminar_imagen(ruta_imagen: str | None):

    if not ruta_imagen:
        return

    nombre_archivo = Path(ruta_imagen).name

    archivo = DIRECTORIO_IMAGENES / nombre_archivo

    try:
        if archivo.exists() and archivo.is_file():
            archivo.unlink()

    except OSError:
        # No afectar una operación de base de datos
        # si ocurre un problema al eliminar el archivo.
        pass


# =====================================================
# REGISTRAR PACIENTE
# =====================================================

@router.post(
    "/register",
    response_model=PetRespuesta,
    status_code=201
)
async def registrar_paciente(

    nombre: str = Form(...),
    especie: str = Form(...),
    raza: str | None = Form(None),
    sexo: str = Form(...),

    fecha_nacimiento: date | None = Form(
        None,
        alias="fechaNacimiento"
    ),

    peso: Decimal | None = Form(None),
    caracteristicas: str | None = Form(None),

    fecha_ingreso: date = Form(
        ...,
        alias="fechaIngreso"
    ),

    nombres: str = Form(...),
    apellido: str = Form(...),
    direccion: str = Form(...),
    telefono: str = Form(...),
    profesion: str | None = Form(None),

    imagen: UploadFile | None = File(None),

    db: Session = Depends(get_db)

):

    archivo_guardado = None

    if peso is not None and peso <= 0:
        raise HTTPException(
            status_code=400,
            detail="El peso debe ser mayor que cero."
        )

    try:

        # Guardar fotografía si fue seleccionada
        ruta_imagen = None

        if imagen and imagen.filename:
            archivo_guardado, ruta_imagen = await guardar_imagen(imagen)

        # Buscar propietario por teléfono
        propietario = (
            db.query(Owner)
            .filter(Owner.telefono == telefono)
            .first()
        )

        # Crear o actualizar propietario
        if propietario is None:

            propietario = Owner(
                nombres=nombres.strip(),
                apellidos=apellido.strip(),
                direccion=direccion.strip(),
                telefono=telefono.strip(),
                profesion=profesion.strip() if profesion else None
            )

            db.add(propietario)
            db.flush()

        else:

            propietario.nombres = nombres.strip()
            propietario.apellidos = apellido.strip()
            propietario.direccion = direccion.strip()
            propietario.telefono = telefono.strip()
            propietario.profesion = (
                profesion.strip() if profesion else None
            )

        # Registrar mascota
        paciente = Pet(
            nombre=nombre.strip(),
            especie=especie,
            raza=raza.strip() if raza else None,
            sexo=sexo,
            fecha_nacimiento=fecha_nacimiento,
            peso=peso,
            caracteristicas=(
                caracteristicas.strip() if caracteristicas else None
            ),
            fecha_ingreso=fecha_ingreso,
            imagen=ruta_imagen,
            id_propietario=propietario.id_propietario
        )

        db.add(paciente)

        db.commit()

        db.refresh(paciente)

        # Consultar mascota incluyendo propietario
        paciente = (
            db.query(Pet)
            .options(joinedload(Pet.propietario))
            .filter(Pet.id_mascota == paciente.id_mascota)
            .first()
        )

        return paciente

    except HTTPException:

        db.rollback()

        if archivo_guardado:
            eliminar_imagen(
                f"/uploads/mascotas/{archivo_guardado.name}"
            )

        raise

    except Exception:

        db.rollback()

        if archivo_guardado:
            eliminar_imagen(
                f"/uploads/mascotas/{archivo_guardado.name}"
            )

        raise HTTPException(
            status_code=500,
            detail="Ocurrió un error al registrar el paciente."
        )


# =====================================================
# LISTAR PACIENTES
# =====================================================

@router.get(
    "/",
    response_model=list[PetRespuesta]
)
def listar_pacientes(

    db: Session = Depends(get_db)

):

    pacientes = (
        db.query(Pet)
        .options(joinedload(Pet.propietario))
        .order_by(Pet.id_mascota.desc())
        .all()
    )

    return pacientes


# =====================================================
# OBTENER PACIENTE POR ID
# =====================================================

@router.get(
    "/{id_mascota}",
    response_model=PetRespuesta
)
def obtener_paciente(

    id_mascota: int,

    db: Session = Depends(get_db)

):

    paciente = (
        db.query(Pet)
        .options(joinedload(Pet.propietario))
        .filter(Pet.id_mascota == id_mascota)
        .first()
    )

    if paciente is None:
        raise HTTPException(
            status_code=404,
            detail="No se encontró el paciente."
        )

    return paciente


# =====================================================
# ACTUALIZAR PACIENTE
# =====================================================

@router.put(
    "/{id_mascota}",
    response_model=PetRespuesta
)
async def actualizar_paciente(

    id_mascota: int,

    nombre: str = Form(...),
    especie: str = Form(...),
    raza: str | None = Form(None),
    sexo: str = Form(...),

    fecha_nacimiento: date | None = Form(
        None,
        alias="fechaNacimiento"
    ),

    peso: Decimal | None = Form(None),
    caracteristicas: str | None = Form(None),

    fecha_ingreso: date = Form(
        ...,
        alias="fechaIngreso"
    ),

    nombres: str = Form(...),
    apellido: str = Form(...),
    direccion: str = Form(...),
    telefono: str = Form(...),
    profesion: str | None = Form(None),

    imagen: UploadFile | None = File(None),

    db: Session = Depends(get_db)

):

    archivo_guardado = None
    ruta_imagen_anterior = None
    cambios_confirmados = False

    try:

        # Buscar paciente
        paciente = (
            db.query(Pet)
            .options(joinedload(Pet.propietario))
            .filter(Pet.id_mascota == id_mascota)
            .first()
        )

        if paciente is None:
            raise HTTPException(
                status_code=404,
                detail="No se encontró el paciente."
            )

        # Validar peso
        if peso is not None and peso <= 0:
            raise HTTPException(
                status_code=400,
                detail="El peso debe ser mayor que cero."
            )

        propietario = paciente.propietario

        # Actualizar información de la mascota
        paciente.nombre = nombre.strip()
        paciente.especie = especie
        paciente.raza = raza.strip() if raza else None
        paciente.sexo = sexo
        paciente.fecha_nacimiento = fecha_nacimiento
        paciente.peso = peso

        paciente.caracteristicas = (
            caracteristicas.strip() if caracteristicas else None
        )

        paciente.fecha_ingreso = fecha_ingreso

        # Actualizar propietario asociado
        propietario.nombres = nombres.strip()
        propietario.apellidos = apellido.strip()
        propietario.direccion = direccion.strip()
        propietario.telefono = telefono.strip()

        propietario.profesion = (
            profesion.strip() if profesion else None
        )

        # Cambiar fotografía solamente si se seleccionó otra
        if imagen and imagen.filename:

            archivo_guardado, nueva_ruta = await guardar_imagen(imagen)

            ruta_imagen_anterior = paciente.imagen

            paciente.imagen = nueva_ruta

        # Confirmar cambios en PostgreSQL
        db.commit()

        cambios_confirmados = True

        # Consultar paciente actualizado
        paciente = (
            db.query(Pet)
            .options(joinedload(Pet.propietario))
            .filter(Pet.id_mascota == id_mascota)
            .first()
        )

        # Eliminar fotografía anterior después de confirmar
        # que la nueva información quedó guardada.
        if ruta_imagen_anterior and archivo_guardado:

            eliminar_imagen(ruta_imagen_anterior)

        return paciente

    except HTTPException:

        if not cambios_confirmados:

            db.rollback()

            if archivo_guardado:
                eliminar_imagen(
                    f"/uploads/mascotas/{archivo_guardado.name}"
                )

        raise

    except Exception:

        if not cambios_confirmados:

            db.rollback()

            if archivo_guardado:
                eliminar_imagen(
                    f"/uploads/mascotas/{archivo_guardado.name}"
                )

        raise HTTPException(
            status_code=500,
            detail="Ocurrió un error al actualizar el paciente."
        )
