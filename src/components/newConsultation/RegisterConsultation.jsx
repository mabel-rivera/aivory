
import React, { useEffect, useRef, useState } from "react";
import styles from "./register_consultation.module.css";

const pasos = [
    {
        id: "anamnesis",
        categoria: "ANAMNESIS",
        pregunta: "¿Cuál es el motivo de consulta de la mascota hoy?",
        descripcion: "Cuénteme brevemente qué trae a consulta hoy. Puede escribir o usar el micrófono.",
        placeholder: "Ej: El propietario refiere que lleva 2 días con vómitos y no quiere comer..."
    },
    {
        id: "antecedentes",
        categoria: "ANTECEDENTES",
        pregunta: "¿Qué antecedentes presenta el paciente?",
        descripcion: "Registre los antecedentes médicos importantes.",
        placeholder: "Enfermedades anteriores, alergias, cirugías o tratamientos previos..."
    },
    {
        id: "examenFisico",
        categoria: "EXAMEN FÍSICO",
        pregunta: "¿Qué hallazgos se encontraron en el examen físico?",
        descripcion: "Describa los resultados de la evaluación clínica.",
        placeholder: "Temperatura, frecuencia cardíaca, frecuencia respiratoria, peso y observaciones..."
    },
    {
        id: "diagnostico",
        categoria: "DIAGNÓSTICO",
        pregunta: "¿Cuál es el diagnóstico del paciente?",
        descripcion: "Registre el diagnóstico establecido por el médico veterinario.",
        placeholder: "Escriba el diagnóstico..."
    },
    {
        id: "tratamiento",
        categoria: "TRATAMIENTO",
        pregunta: "¿Qué tratamiento se le debe administrar?",
        descripcion: "Indique los medicamentos, procedimientos y dosis.",
        placeholder: "Medicamento, dosis, vía de administración y frecuencia..."
    },
    {
        id: "recomendaciones",
        categoria: "RECOMENDACIONES",
        pregunta: "¿Qué recomendaciones debe seguir el propietario?",
        descripcion: "Registre los cuidados y las indicaciones para el seguimiento.",
        placeholder: "Cuidados en casa, alimentación y fecha del próximo control..."
    }
];

const datosIniciales = {
    anamnesis: "",
    antecedentes: "",
    examenFisico: "",
    diagnostico: "",
    tratamiento: "",
    recomendaciones: ""
};

const RegisterConsultation = ({
    abierto,
    onCerrar,
    pacientes = [],
    onGuardar
}) => {
    const [pasoActual, setPasoActual] = useState(0);
    const [pacienteId, setPacienteId] = useState("");
    const [datosConsulta, setDatosConsulta] = useState(datosIniciales);
    const [escuchando, setEscuchando] = useState(false);
    const [mensajeVoz, setMensajeVoz] = useState("");

    const reconocimientoRef = useRef(null);

    const esResumen = pasoActual === pasos.length;
    const paso = pasos[pasoActual];
    const totalPasos = pasos.length + 1;

    const porcentaje = Math.round(
        ((pasoActual + 1) / totalPasos) * 100
    );

    const pacienteActual = pacientes.find(
        (paciente) => String(paciente.id) === String(pacienteId)
    );

    useEffect(() => {
        if (abierto) {
            setPasoActual(0);
            setPacienteId("");
            setDatosConsulta({ ...datosIniciales });
            setMensajeVoz("");
            setEscuchando(false);
        } else {
            reconocimientoRef.current?.abort();
            reconocimientoRef.current = null;
            setEscuchando(false);
        }

        return () => {
            reconocimientoRef.current?.abort();
        };
    }, [abierto]);

    if (!abierto) return null;

    const cerrar = () => {
        reconocimientoRef.current?.abort();
        reconocimientoRef.current = null;
        setEscuchando(false);
        onCerrar();
    };

    const actualizarCampo = (valor) => {
        setDatosConsulta((anterior) => ({
            ...anterior,
            [paso.id]: valor
        }));
    };

    const iniciarVoz = () => {
        if (escuchando) {
            reconocimientoRef.current?.stop();
            return;
        }

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setMensajeVoz("El reconocimiento de voz no está disponible en este navegador.");
            return;
        }

        setMensajeVoz("");

        const reconocimiento = new SpeechRecognition();
        reconocimiento.lang = "es-CO";
        reconocimiento.continuous = true;
        reconocimiento.interimResults = true;

        reconocimiento.onresult = (event) => {
            let textoFinal = "";
            let textoTemporal = "";

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const resultado = event.results[i];

                if (resultado.isFinal) {
                    textoFinal += resultado[0].transcript + " ";
                } else {
                    textoTemporal += resultado[0].transcript;
                }
            }

            if (textoFinal) {
                setDatosConsulta((anterior) => ({
                    ...anterior,
                    [paso.id]: anterior[paso.id]
                        ? `${anterior[paso.id]} ${textoFinal}`.trim()
                        : textoFinal.trim()
                }));
            }

            if (textoTemporal) {
                setMensajeVoz(`Escuchando: ${textoTemporal}`);
            }
        };

        reconocimiento.onerror = (event) => {
            setEscuchando(false);
            reconocimientoRef.current = null;

            setMensajeVoz(
                event.error === "not-allowed"
                    ? "Debes permitir el acceso al micrófono."
                    : "No fue posible reconocer la voz. Intenta nuevamente."
            );
        };

        reconocimiento.onend = () => {
            setEscuchando(false);
            reconocimientoRef.current = null;
        };

        reconocimientoRef.current = reconocimiento;

        try {
            reconocimiento.start();
            setEscuchando(true);
        } catch {
            setMensajeVoz("No fue posible iniciar el micrófono.");
        }
    };

    const siguientePaso = () => {
        reconocimientoRef.current?.stop();
        setEscuchando(false);
        setMensajeVoz("");
        setPasoActual((anterior) => anterior + 1);
    };

    const anteriorPaso = () => {
        reconocimientoRef.current?.stop();
        setEscuchando(false);
        setMensajeVoz("");
        setPasoActual((anterior) => anterior - 1);
    };

    const guardarConsulta = () => {
        const consulta = {
            id_mascota: pacienteId,
            ...datosConsulta
        };

        if (onGuardar) {
            onGuardar(consulta);
        } else {
            console.log("Consulta pendiente de guardar:", consulta);
        }

        cerrar();
    };

    return (
        <div className={styles.modalOverlay}>
            <div
                className={styles.consultationModal}
                role="dialog"
                aria-modal="true"
                aria-labelledby="registerConsultationTitle"
            >
                {/* ENCABEZADO */}
                <header className={styles.modalHeader}>
                    <div className={styles.modalTitle}>
                        <div className={styles.modalLogo}>
                            <i className="bi bi-clipboard2-pulse"></i>
                        </div>

                        <div>
                            <h4 id="registerConsultationTitle">
                                Nueva Consulta
                            </h4>
                            <p>Registro de historia clínica</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className={styles.closeButton}
                        onClick={cerrar}
                    >
                        <i className="bi bi-x-lg"></i>
                    </button>
                </header>

                {/* PROGRESO */}
                <div className={styles.progressContainer}>
                    <div className={styles.progressInfo}>
                        <span>Paso {pasoActual + 1} de {totalPasos}</span>
                        <span>{porcentaje}%</span>
                    </div>

                    <div className={styles.progressBar}>
                        <div
                            className={styles.progressFill}
                            style={{ width: `${porcentaje}%` }}
                        ></div>
                    </div>
                </div>

                {/* SELECCIÓN DEL PACIENTE */}
                <div className={styles.patientSelector}>
                    <label htmlFor="patientSelect">
                        Seleccionar paciente *
                    </label>

                    <select
                        id="patientSelect"
                        value={pacienteId}
                        onChange={(e) => setPacienteId(e.target.value)}
                    >
                        <option value="">Seleccionar...</option>

                        {pacientes.map((paciente) => (
                            <option
                                key={paciente.id}
                                value={paciente.id}
                            >
                                {paciente.nombre}
                            </option>
                        ))}
                    </select>
                </div>

                {/* CONTENIDO */}
                <main className={styles.modalBody}>
                    {!esResumen ? (
                        <>
                            <div className={styles.stepHeading}>
                                <span className={styles.stepNumber}>
                                    {pasoActual + 1}
                                </span>

                                <div>
                                    <span className={styles.stepCategory}>
                                        {paso.categoria}
                                    </span>

                                    <h5>{paso.pregunta}</h5>
                                    <p>{paso.descripcion}</p>
                                </div>
                            </div>

                            <div className={styles.inputWithMic}>
                                <textarea
                                    value={datosConsulta[paso.id]}
                                    onChange={(e) => actualizarCampo(e.target.value)}
                                    placeholder={paso.placeholder}
                                    rows={4}
                                />

                                <button
                                    type="button"
                                    className={`${styles.microphoneButton} ${
                                        escuchando ? styles.listening : ""
                                    }`}
                                    onClick={iniciarVoz}
                                    title={escuchando ? "Detener dictado" : "Dictar por voz"}
                                >
                                    <i className={`bi ${
                                        escuchando ? "bi-stop-fill" : "bi-mic-fill"
                                    }`}></i>
                                </button>
                            </div>

                            {mensajeVoz && (
                                <p className={styles.voiceMessage}>
                                    {mensajeVoz}
                                </p>
                            )}
                        </>
                    ) : (
                        <div className={styles.summaryContainer}>
                            <div className={styles.summaryIcon}>
                                <i className="bi bi-clipboard-check"></i>
                            </div>

                            <h5>Resumen de la consulta</h5>
                            <p>Revisa la información antes de finalizar.</p>

                            <div className={styles.summaryPatient}>
                                <strong>Paciente</strong>
                                <span>{pacienteActual?.nombre || "No seleccionado"}</span>
                            </div>

                            {pasos.map((item, index) => (
                                <div className={styles.summaryItem} key={item.id}>
                                    <div>
                                        <strong>{item.categoria}</strong>
                                        <p>
                                            {datosConsulta[item.id] ||
                                                "Sin información registrada"}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setPasoActual(index)}
                                        aria-label={`Editar ${item.categoria}`}
                                    >
                                        <i className="bi bi-pencil"></i>
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </main>

                {/* NAVEGACIÓN */}
                <footer className={styles.modalFooter}>
                    <button
                        type="button"
                        className={styles.previousButton}
                        onClick={pasoActual === 0 ? cerrar : anteriorPaso}
                    >
                        <i className="bi bi-chevron-left"></i>
                        {pasoActual === 0 ? "Cancelar" : "Anterior"}
                    </button>

                    <div className={styles.stepDots}>
                        {Array.from({ length: totalPasos }, (_, index) => (
                            <span
                                key={index}
                                className={
                                    index === pasoActual
                                        ? styles.activeDot
                                        : index < pasoActual
                                            ? styles.completedDot
                                            : ""
                                }
                            ></span>
                        ))}
                    </div>

                    {!esResumen ? (
                        <button
                            type="button"
                            className={styles.continueButton}
                            onClick={siguientePaso}
                            disabled={
                                !pacienteId ||
                                !datosConsulta[paso.id].trim() ||
                                escuchando
                            }
                        >
                            Continuar
                            <i className="bi bi-chevron-right"></i>
                        </button>
                    ) : (
                        <button
                            type="button"
                            className={styles.continueButton}
                            onClick={guardarConsulta}
                            disabled={!pacienteId}
                        >
                            Finalizar
                            <i className="bi bi-check-lg"></i>
                        </button>
                    )}
                </footer>
            </div>
        </div>
    );
};

export default RegisterConsultation;
