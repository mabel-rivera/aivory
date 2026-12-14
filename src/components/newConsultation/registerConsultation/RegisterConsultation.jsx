
import React, { useEffect, useState } from "react";
import styles from "./register_consultation.module.css";

import VoiceAssistant from "./VoiceAssistant";
import WrittenForm from "./WrittenForm";
import ReviewHistory from "./ReviewHistory";

import { datosValoracionIniciales } from "./consultationSteps";

const crearDatosIniciales = () => ({
    ...datosValoracionIniciales,
    evaluaciones: [],
    observaciones: {}
});

const RegisterConsultation = ({
    abierto,
    onCerrar,
    pacientes = [],
    onGuardar
}) => {
    const [pacienteId, setPacienteId] = useState("");
    const [modalidad, setModalidad] = useState("");
    const [pantalla, setPantalla] = useState("inicio");
    const [datos, setDatos] = useState(crearDatosIniciales);

    const paciente = pacientes.find(
        (item) =>
            String(item.id_mascota ?? item.id) === String(pacienteId)
    );

    useEffect(() => {
        if (abierto) {
            setPacienteId("");
            setModalidad("");
            setPantalla("inicio");
            setDatos(crearDatosIniciales());
        }
    }, [abierto]);

    if (!abierto) return null;

    // Cerrar la ventana
    const cerrar = () => {
        setPantalla("inicio");
        setModalidad("");
        onCerrar();
    };

    // Seleccionar modalidad de diligenciamiento
    const iniciarRegistro = (tipo) => {
        if (!pacienteId) {
            alert("Primero debes seleccionar un paciente.");
            return;
        }

        setModalidad(tipo);
        setPantalla("registro");
    };

    // Regresar a la selección de modalidad
    const volverASeleccion = () => {
        setPantalla("inicio");
        setModalidad("");
    };

    // Pasar a la revisión
    const finalizarRegistro = () => {
        setPantalla("revision");
    };

    // Confirmar y guardar la historia clínica
    const confirmarHistoria = async () => {
        const camposVacios = Object.entries(datosValoracionIniciales)
            .filter(([id]) => !String(datos[id] ?? "").trim());

        if (camposVacios.length > 0) {
            alert(
                "Debes completar todos los datos generales de la valoración."
            );
            return;
        }

        const historia = {
            id_paciente: Number(pacienteId),
            fecha_hora: new Date().toISOString(),
            valoracion: { ...datos },
            modalidad
        };

        try {
            if (!onGuardar) {
                alert(
                    "El servicio de almacenamiento todavía no está conectado. " +
                    "La información no se ha guardado."
                );
                return;
            }

            await onGuardar(historia);

            alert("La historia clínica fue guardada correctamente.");
            cerrar();

        } catch (error) {
            console.error(
                "Error al guardar la historia clínica:",
                error
            );

            alert(
                "No fue posible guardar la historia clínica. " +
                "Puedes volver a revisar la información."
            );
        }
    };

    return (
        <div className={styles.modalOverlay}>
            <div
                className={`${styles.consultationModal} modal-content`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="registerTitle"
            >

                {/* ENCABEZADO */}
                <header className={`${styles.modalHeader} modal-header`}>
                    <div className="d-flex align-items-center gap-3">
                        <div className={styles.modalLogo}>
                            <i className="bi bi-heart-pulse"></i>
                        </div>

                        <div>
                            <h4 id="registerTitle" className="mb-1">
                                Nueva consulta
                            </h4>

                            <p className="mb-0">
                                Historia clínica de Casa Veterinaria
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className={styles.closeButton}
                        onClick={cerrar}
                        aria-label="Cerrar ventana"
                    >
                        <i className="bi bi-x-lg"></i>
                    </button>
                </header>

                {/* CONTENIDO */}
                <main className={`${styles.modalBody} modal-body`}>

                    {/* PANTALLA INICIAL */}
                    {pantalla === "inicio" && (
                        <div className={styles.startScreen}>

                            <div className="text-center mb-2">
                                <div className={styles.startIcon}>
                                    <i className="bi bi-clipboard2-pulse"></i>
                                </div>

                                <h5 className="mt-3 mb-2">
                                    Registro de consulta
                                </h5>

                                <p className="text-secondary mb-0">
                                    Selecciona el paciente y el método
                                    para diligenciar su historia clínica.
                                </p>
                            </div>

                            {/* SELECCIÓN DEL PACIENTE */}
                            <div className="mb-2">
                                <label
                                    htmlFor="pacienteConsulta"
                                    className="form-label fw-semibold"
                                >
                                    <i className="bi bi-heart me-2"></i>
                                    Seleccionar paciente
                                </label>

                                <select
                                    id="pacienteConsulta"
                                    className="form-select"
                                    value={pacienteId}
                                    onChange={(e) =>
                                        setPacienteId(e.target.value)
                                    }
                                >
                                    <option value="">
                                        Seleccionar paciente...
                                    </option>

                                    {pacientes.map((item) => (
                                        <option
                                            key={item.id_mascota ?? item.id}
                                            value={item.id_mascota ?? item.id}
                                        >
                                            {item.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {paciente && (
                                <div className={styles.selectedPatient}>
                                    <i className="bi bi-check-circle-fill"></i>

                                    <span>
                                        Paciente seleccionado:{" "}
                                        <strong>{paciente.nombre}</strong>
                                    </span>
                                </div>
                            )}

                            {/* SELECCIÓN DE MODALIDAD */}
                            <div className="mt-3">
                                <h5 className="mb-3">
                                    ¿Cómo deseas diligenciar la historia clínica?
                                </h5>

                                <div className="row g-3">

                                    {/* MODALIDAD POR VOZ */}
                                    <div className="col-md-6">
                                        <button
                                            type="button"
                                            className={`${styles.modeCard} card w-100 h-100`}
                                            disabled={!pacienteId}
                                            onClick={() =>
                                                iniciarRegistro("voz")
                                            }
                                        >
                                            <div className="card-body text-center">
                                                <div className={styles.modeIcon}>
                                                    <i className="bi bi-mic-fill"></i>
                                                </div>

                                                <h6 className="fw-bold mt-3">
                                                    Por voz
                                                </h6>

                                                <p className="text-secondary small mb-0">
                                                    Diligenciar con el asistente
                                                    inteligente Aivory.
                                                </p>
                                            </div>
                                        </button>
                                    </div>

                                    {/* MODALIDAD ESCRITA */}
                                    <div className="col-md-6">
                                        <button
                                            type="button"
                                            className={`${styles.modeCard} card w-100 h-100`}
                                            disabled={!pacienteId}
                                            onClick={() =>
                                                iniciarRegistro("escrito")
                                            }
                                        >
                                            <div className="card-body text-center">
                                                <div className={styles.modeIcon}>
                                                    <i className="bi bi-keyboard-fill"></i>
                                                </div>

                                                <h6 className="fw-bold mt-3">
                                                    Por escrito
                                                </h6>

                                                <p className="text-secondary small mb-0">
                                                    Diligenciar manualmente
                                                    el formulario clínico.
                                                </p>
                                            </div>
                                        </button>
                                    </div>

                                </div>
                            </div>

                        </div>
                    )}

                    {/* MODALIDAD POR VOZ */}
                    {pantalla === "registro" && modalidad === "voz" && (
                        <VoiceAssistant
                            datos={datos}
                            setDatos={setDatos}
                            onFinalizar={finalizarRegistro}
                            onVolver={volverASeleccion}
                        />
                    )}

                    {/* MODALIDAD ESCRITA */}
                    {pantalla === "registro" && modalidad === "escrito" && (
                        <WrittenForm
                            datos={datos}
                            setDatos={setDatos}
                            onVolver={volverASeleccion}
                            onContinuar={finalizarRegistro}
                        />
                    )}

                    {/* REVISIÓN DE HISTORIA CLÍNICA */}
                    {pantalla === "revision" && (
                        <ReviewHistory
                            datos={datos}
                            setDatos={setDatos}
                            paciente={paciente}
                            onVolver={() => setPantalla("registro")}
                            onConfirmar={confirmarHistoria}
                        />
                    )}

                </main>
            </div>
        </div>
    );
};

export default RegisterConsultation;
