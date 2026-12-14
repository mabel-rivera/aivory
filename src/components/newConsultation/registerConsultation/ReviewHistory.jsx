
import React from "react";
import { camposValoracion } from "./consultationSteps";
import styles from "./review_history.module.css";

const ReviewHistory = ({
    datos,
    setDatos,
    paciente,
    onConfirmar,
    onVolver
}) => {
    const editarCampo = (id, valor) => {
        setDatos((anterior) => ({
            ...anterior,
            [id]: valor
        }));
    };

    const editarEvaluacion = (parteId, valor) => {
        setDatos((anterior) => ({
            ...anterior,
            evaluaciones: anterior.evaluaciones.map((item) =>
                item.parteId === parteId
                    ? { ...item, valor }
                    : item
            )
        }));
    };

    const editarObservacion = (sistemaId, valor) => {
        setDatos((anterior) => ({
            ...anterior,
            observaciones: {
                ...anterior.observaciones,
                [sistemaId]: valor
            }
        }));
    };

    return (
        <div className={styles.review}>
            <div className={styles.heading}>
                <i className="bi bi-clipboard-check"></i>
                <h4>Revisión de historia clínica</h4>
                <p>Verifica la información antes de guardarla.</p>
            </div>

            <div className={styles.patient}>
                <strong>Paciente:</strong>
                <span>{paciente?.nombre || "No seleccionado"}</span>
            </div>

            <h5>Datos generales</h5>

            {camposValoracion.map((campo) => (
                <div className={styles.reviewField} key={campo.id}>
                    <label>{campo.label}</label>

                    <textarea
                        value={datos[campo.id] ?? ""}
                        onChange={(e) =>
                            editarCampo(campo.id, e.target.value)
                        }
                        rows={2}
                    />
                </div>
            ))}

            <h5>Sistemas evaluados</h5>

            {datos.evaluaciones.map((item) => (
                <div className={styles.reviewField} key={`${item.sistemaId}-${item.parteId}`}>
                    <label>
                        {item.sistemaNombre} / {item.parteNombre}
                    </label>

                    <textarea
                        value={item.valor}
                        onChange={(e) =>
                            editarEvaluacion(item.parteId, e.target.value)
                        }
                        rows={3}
                    />
                </div>
            ))}

            {Object.entries(datos.observaciones || {}).map(
                ([sistemaId, observacion]) => (
                    <div className={styles.reviewField} key={sistemaId}>
                        <label>Observaciones del sistema {sistemaId}</label>

                        <textarea
                            value={observacion}
                            onChange={(e) =>
                                editarObservacion(sistemaId, e.target.value)
                            }
                            rows={2}
                        />
                    </div>
                )
            )}

            <div className={styles.actions}>
                <button type="button" onClick={onVolver}>
                    Volver a editar
                </button>

                <button type="button" onClick={onConfirmar}>
                    Confirmar y guardar historia clínica
                </button>
            </div>
        </div>
    );
};

export default ReviewHistory;
