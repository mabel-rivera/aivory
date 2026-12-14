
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


# CONFIGURACIÓN DE FOTOGRAFÍAS

DIRECTORIO_IMAGENES = (
    Path(__file__).resolve().parents[2] / "uploads" / "mascotas"
)

DIRECTORIO_IMAGENES.mkdir(parents=True, exist_ok=True)

TAMANO_MAXIMO_IMAGEN = 5 * 1024 * 1024

TIPOS_IMAGEN = {
    "image/jpeg": ".jpg",
    "image/png": ".png"
}


# GUARDAR Y VALIDAR FOTOGRAFÍA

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


# ELIMINAR FOTOGRAFÍA

def eliminar_imagen(ruta_imagen: str | None):

    if not ruta_imagen:
        return

    nombre_archivo = Path(ruta_imagen).name
    archivo = DIRECTORIO_IMAGENES / nombre_archivo

    try:
        if archivo.exists() and archivo.is_file():
            archivo.unlink()

    except OSError:
        pass


#  VALIDAR Y NORMALIZAR DATOS DEL PROPIETARIO

def normalizar_propietario(
    tipo_identificacion: str,
    numero_identificacion: str,
    nombres: str,
    apellido: str,
    direccion: str,
    telefono: str,
    profesion: str | None
):

    tipo_identificacion = tipo_identificacion.strip()
    numero_identificacion = numero_identificacion.strip()
    nombres = nombres.strip()
    apellido = apellido.strip()
    direccion = direccion.strip()
    telefono = telefono.strip()

    if not all([
        tipo_identificacion,
        numero_identificacion,
        nombres,
        apellido,
        direccion,
        telefono
    ]):
        raise HTTPException(
            status_code=400,
            detail="Completa todos los campos obligatorios del propietario."
        )

    return {
        "tipo_identificacion": tipo_identificacion,
        "numero_identificacion": numero_identificacion,
        "nombres": nombres,
        "apellidos": apellido,
        "direccion": direccion,
        "telefono": telefono,
        "profesion": profesion.strip() if profesion else None
    }


# CREAR O ACTUALIZAR PROPIETARIO POR IDENTIFICACIÓN

def obtener_o_crear_propietario(datos: dict, db: Session):

    propietario = (
        db.query(Owner)
        .filter(
            Owner.numero_identificacion
            == datos["numero_identificacion"]
        )
        .first()
    )

    if propietario is None:

        propietario = Owner(**datos)

        db.add(propietario)
        db.flush()

    else:

        propietario.tipo_identificacion = datos["tipo_identificacion"]
        propietario.nombres = datos["nombres"]
        propietario.apellidos = datos["apellidos"]
        propietario.direccion = datos["direccion"]
        propietario.telefono = datos["telefono"]
        propietario.profesion = datos["profesion"]

    return propietario


# REGISTRAR PACIENTE


# REGISTRAR PACIENTE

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

    tipo_identificacion: str = Form(...),
    numero_identificacion: str = Form(...),

    nombres: str = Form(...),
    apellido: str = Form(...),
    direccion: str = Form(...),
    telefono: str = Form(...),
    profesion: str | None = Form(None),

    imagen: UploadFile | None = File(None),

    db: Session = Depends(get_db)
):
    ruta_imagen = None

    if peso is not None and peso <= 0:
        raise HTTPException(
            status_code=400,
            detail="El peso debe ser mayor que cero."
        )

    try:
        # Buscar propietario por su número de identificación.
        propietario = (
            db.query(Owner)
            .filter(
                Owner.numero_identificacion ==
                numero_identificacion.strip()
            )
            .first()
        )

        # Crear propietario si todavía no existe.
        if propietario is None:
            propietario = Owner(
                tipo_identificacion=tipo_identificacion,
                numero_identificacion=numero_identificacion.strip(),
                nombres=nombres.strip(),
                apellidos=apellido.strip(),
                direccion=direccion.strip(),
                telefono=telefono.strip(),
                profesion=profesion.strip() if profesion else None
            )

            db.add(propietario)
            db.flush()

        else:
            # Actualizar los datos del propietario existente.
            propietario.tipo_identificacion = tipo_identificacion
            propietario.nombres = nombres.strip()
            propietario.apellidos = apellido.strip()
            propietario.direccion = direccion.strip()
            propietario.telefono = telefono.strip()
            propietario.profesion = (
                profesion.strip() if profesion else None
            )

        # Guardar fotografía de la mascota.
        if imagen and imagen.filename:
            archivo_guardado, ruta_imagen = await guardar_imagen(imagen)

        # Registrar mascota asociándola por número de identificación.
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
            numero_identificacion=propietario.numero_identificacion
        )

        db.add(paciente)
        db.commit()
        db.refresh(paciente)

        # Recuperar paciente con sus datos de propietario.
        paciente = (
            db.query(Pet)
            .options(joinedload(Pet.propietario))
            .filter(Pet.id_mascota == paciente.id_mascota)
            .first()
        )

        return paciente

    except HTTPException:
        db.rollback()

        if ruta_imagen:
            eliminar_imagen(ruta_imagen)

        raise

    except Exception as error:
        db.rollback()

        if ruta_imagen:
            eliminar_imagen(ruta_imagen)

        print(f"Error detallado al registrar paciente: {error}")

        raise HTTPException(
            status_code=500,
            detail="Ocurrió un error al registrar el paciente."
        )

# LISTAR PACIENTES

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

    tipo_identificacion: str = Form(...),
    numero_identificacion: str = Form(...),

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

        # Validar datos del propietario
        datos_propietario = normalizar_propietario(
            tipo_identificacion,
            numero_identificacion,
            nombres,
            apellido,
            direccion,
            telefono,
            profesion
        )

        # Buscar o crear propietario por identificación
        propietario = obtener_o_crear_propietario(
            datos_propietario,
            db
        )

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

        # Asociar mascota con el propietario correspondiente
        paciente.numero_identificacion = (
            propietario.numero_identificacion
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
