
import React from "react";
import {
    camposValoracion,
    sistemasIniciales
} from "./consultationSteps";

import styles from "./written_form.module.css";

const WrittenForm = ({
    datos,
    setDatos,
    onVolver,
    onContinuar
}) => {
    // Actualizar datos generales
    const actualizarCampo = (id, valor) => {
        setDatos((anterior) => ({
            ...anterior,
            [id]: valor
        }));
    };

    // Agregar una parte del sistema
    const agregarParte = (sistema, parte) => {
        setDatos((anterior) => {
            const evaluaciones = [...(anterior.evaluaciones || [])];

            const existe = evaluaciones.some(
                (item) =>
                    item.sistemaId === sistema.id &&
                    item.parteId === parte.id
            );

            if (existe) return anterior;

            return {
                ...anterior,
                evaluaciones: [
                    ...evaluaciones,
                    {
                        sistemaId: sistema.id,
                        sistemaNombre: sistema.nombre,
                        parteId: parte.id,
                        parteNombre: parte.nombre,
                        valor: ""
                    }
                ]
            };
        });
    };

    // Actualizar descripción de una parte
    const actualizarEvaluacion = (sistemaId, parteId, valor) => {
        setDatos((anterior) => ({
            ...anterior,
            evaluaciones: anterior.evaluaciones.map((item) =>
                item.sistemaId === sistemaId &&
                item.parteId === parteId
                    ? { ...item, valor }
                    : item
            )
        }));
    };

    // Quitar una parte seleccionada
    const eliminarParte = (sistemaId, parteId) => {
        setDatos((anterior) => ({
            ...anterior,
            evaluaciones: anterior.evaluaciones.filter(
                (item) =>
                    !(
                        item.sistemaId === sistemaId &&
                        item.parteId === parteId
                    )
            )
        }));
    };

    // Actualizar observaciones generales del sistema
    const actualizarObservacion = (sistemaId, valor) => {
        setDatos((anterior) => ({
            ...anterior,
            observaciones: {
                ...anterior.observaciones,
                [sistemaId]: valor
            }
        }));
    };

    return (
        <div className={styles.form}>

            {/* DATOS GENERALES */}
            <h5>Datos generales de la valoración</h5>

            {camposValoracion.map((campo) => (
                <div className={styles.field} key={campo.id}>
                    <label htmlFor={campo.id}>
                        {campo.label}
                        {campo.requerido && <span> *</span>}
                    </label>

                    <textarea
                        id={campo.id}
                        rows={2}
                        value={datos[campo.id] ?? ""}
                        onChange={(e) =>
                            actualizarCampo(campo.id, e.target.value)
                        }
                        placeholder={campo.placeholder}
                    />
                </div>
            ))}

            <hr />

            {/* SISTEMAS */}
            <h5>Evaluación de los sistemas</h5>

            <p className={styles.help}>
                Selecciona los sistemas y las partes que deseas evaluar.
                Las partes que no selecciones no se registrarán como evaluadas.
            </p>

            {sistemasIniciales.map((sistema) => (
                <section
                    className={styles.system}
                    key={sistema.id}
                >
                    <h6>{sistema.nombre}</h6>

                    <div className={styles.parts}>
                        {sistema.partes.map((parte) => {
                            const seleccionada = (
                                datos.evaluaciones || []
                            ).some(
                                (item) =>
                                    item.sistemaId === sistema.id &&
                                    item.parteId === parte.id
                            );

                            return (
                                <label key={parte.id}>
                                    <input
                                        type="checkbox"
                                        checked={seleccionada}
                                        onChange={() =>
                                            seleccionada
                                                ? eliminarParte(
                                                    sistema.id,
                                                    parte.id
                                                )
                                                : agregarParte(
                                                    sistema,
                                                    parte
                                                )
                                        }
                                    />

                                    {parte.nombre}
                                </label>
                            );
                        })}
                    </div>

                    {/* OBSERVACIONES DEL SISTEMA */}
                    <label
                        className={styles.observationLabel}
                        htmlFor={`observacion-${sistema.id}`}
                    >
                        Observaciones del sistema
                    </label>

                    <textarea
                        id={`observacion-${sistema.id}`}
                        rows={2}
                        value={
                            datos.observaciones?.[sistema.id] ?? ""
                        }
                        onChange={(e) =>
                            actualizarObservacion(
                                sistema.id,
                                e.target.value
                            )
                        }
                        placeholder="Observaciones generales del sistema..."
                    />
                </section>
            ))}

            {/* DESCRIPCIONES DE LAS PARTES SELECCIONADAS */}
            <h5>Descripción de las partes seleccionadas</h5>

            {(datos.evaluaciones || []).length > 0 ? (
                datos.evaluaciones.map((item) => (
                    <div
                        className={styles.field}
                        key={`${item.sistemaId}-${item.parteId}`}
                    >
                        <label>
                            {item.sistemaNombre} - {item.parteNombre}
                        </label>

                        <textarea
                            rows={3}
                            value={item.valor}
                            onChange={(e) =>
                                actualizarEvaluacion(
                                    item.sistemaId,
                                    item.parteId,
                                    e.target.value
                                )
                            }
                            placeholder="Describe los hallazgos..."
                        />
                    </div>
                ))
            ) : (
                <p className={styles.help}>
                    Todavía no has seleccionado ninguna parte para evaluar.
                </p>
            )}

            {/* BOTONES DE NAVEGACIÓN */}
            <div className={styles.formNavigation}>

                <button
                    type="button"
                    className={styles.backButton}
                    onClick={onVolver}
                >
                    <i className="bi bi-arrow-left"></i>
                    Volver
                </button>

                <button
                    type="button"
                    className={styles.nextButton}
                    onClick={onContinuar}
                >
                    Revisar historia clínica
                    <i className="bi bi-arrow-right"></i>
                </button>

            </div>

        </div>
    );
};

export default WrittenForm;
