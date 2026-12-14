from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models.owner import Owner
from ..schemas.owners import OwnerConMascotasRespuesta
from ..schemas.owners import OwnerRespuesta

from fastapi import HTTPException


router = APIRouter(
    prefix="/owners",
    tags=["Propietarios"]
)


@router.get("/", response_model=list[OwnerConMascotasRespuesta])
def listar_propietarios(db: Session = Depends(get_db)):

    propietarios = (
        db.query(Owner)
        .options(selectinload(Owner.mascotas))
        .order_by(Owner.fecha_creacion.desc())
        .all()
    )

    return propietarios

@router.get("/{numero_identificacion}", response_model=OwnerRespuesta)
def buscar_propietario(
    numero_identificacion: str,
    db: Session = Depends(get_db)
):
    propietario = (
        db.query(Owner)
        .filter(
            Owner.numero_identificacion == numero_identificacion.strip()
        )
        .first()
    )

    if not propietario:
        raise HTTPException(
            status_code=404,
            detail="No se encontró un propietario con ese número de identificación."
        )

    return propietario