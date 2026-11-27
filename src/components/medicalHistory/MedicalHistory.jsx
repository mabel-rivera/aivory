    import React, { useEffect, useMemo, useState } from "react";
    import styles from "./medical_history.module.css";
    import Consultations from "./Consultations";
    import Vaccines from "./Vaccines";
    import Treatments from "./Treatments";
    import Hospitalization from "./Hospitalization";

    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

    const MedicalHistory = () => {
    const [pacientes, setPacientes] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);
    const [seccionActiva, setSeccionActiva] = useState("consultas");

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    const pacientesFiltrados = useMemo(() => {
        const termino = busqueda.toLowerCase().trim();

        return pacientes.filter((paciente) =>
        `${paciente.nombre} ${paciente.propietario}`
            .toLowerCase()
            .includes(termino),
        );
    }, [busqueda, pacientes]);

    useEffect(() => {
        setSeccionActiva("consultas");
    }, [pacienteSeleccionado]);

    useEffect(() => {
        const obtenerPacientes = async () => {
            try {
                setCargando(true);
                setError("");

                const respuesta = await fetch(`${API_URL}/pets/`);

                if (!respuesta.ok) {
                    throw new Error("No fue posible obtener los pacientes.");
                }

                const datos = await respuesta.json();

                const pacientesAdaptados = datos.map((mascota) => ({
                    id: mascota.id_mascota,
                    nombre: mascota.nombre,
                    especie: mascota.especie,
                    raza: mascota.raza || "Raza no registrada",
                    sexo: mascota.sexo,
                    telefono: mascota.propietario?.telefono || "",
                    peso: mascota.peso !== null && mascota.peso !== undefined
                    ? `${mascota.peso} kg`
                    : "No registrado",
                    imagen: mascota.imagen
                    ? mascota.imagen.startsWith("http")
                        ? mascota.imagen
                        : `${API_URL}${mascota.imagen.startsWith("/") ? "" : "/"}${mascota.imagen}`
                    : null,

                    propietario: mascota.propietario
                        ? `${mascota.propietario.nombres} ${mascota.propietario.apellidos}`.trim()
                        : "Sin propietario",

                    historias: []
                }));

                setPacientes(pacientesAdaptados);

            } catch (error) {
                console.error("Error al cargar pacientes:", error);
                setError("No fue posible cargar los pacientes. Verifica la conexión con el servidor.");
            } finally {
                setCargando(false);
            }
        };

        obtenerPacientes();
    }, []);

    return (
        <div className={`${styles.medicalHistoryContainer} container-fluid`}>
        <div className="row h-100 g-4">
            {/* PANEL IZQUIERDO: LISTADO DE PACIENTES */}
            <div className="col-12 col-lg-4 col-xl-4 h-100">
                <aside className={`${styles.patientPanel} h-100`}>
                    <div className={styles.patientPanelHeader}>
                        <h5>Seleccionar paciente</h5>

                        <div className={styles.searchContainer}>
                            <i className="bi bi-search"></i>
                            
                            <input
                                type="text"
                                placeholder="Buscar por paciente o propietario..."
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                            />
                            
                            {busqueda && (
                                <button
                                    type="button"
                                    className={styles.clearSearchButton}
                                    onClick={() => setBusqueda("")}
                                    aria-label="Limpiar búsqueda"
                                >
                                    <i className="bi bi-x-lg"></i>
                                </button>
                            )}
                        </div>
                    </div>

                <div className={styles.patientList}>

                    {cargando ? (

                        <div className={styles.noPatients}>
                            <div className="spinner-border text-success" role="status">
                                <span className="visually-hidden">Cargando...</span>
                            </div>
                            <p>Cargando pacientes...</p>
                        </div>

                    ) : error ? (

                        <div className={styles.noPatients}>
                            <i className="bi bi-exclamation-circle"></i>
                            <p>{error}</p>
                        </div>

                    ) : pacientesFiltrados.length > 0 ? (

                        pacientesFiltrados.map((paciente) => (

                            <button
                                type="button"
                                key={paciente.id}
                                className={`${styles.patientItem} d-flex align-items-center gap-3 w-100 ${
                                    pacienteSeleccionado?.id === paciente.id
                                        ? styles.patientItemActive
                                        : ""
                                }`}
                                onClick={() => setPacienteSeleccionado(paciente)}
                            >

                                <div className={styles.patientImage}>
                                    {paciente.imagen ? (
                                        <img
                                            src={paciente.imagen}
                                            alt={paciente.nombre}
                                            onError={(e) => {
                                                e.currentTarget.style.display = "none";
                                            }}
                                        />
                                    ) : (
                                        <i className="bi bi-heart-pulse-fill"></i>
                                    )}
                                </div>

                                <div className={`${styles.patientInfo} d-flex flex-column`}>
                                    <strong>{paciente.nombre}</strong>
                                    <span>{paciente.raza}</span>
                                    <small>{paciente.propietario}</small>
                                </div>

                                <i className={`bi bi-chevron-right ms-auto ${styles.patientArrow}`}></i>

                            </button>

                        ))

                    ) : (

                        <div className={styles.noPatients}>
                            <i className="bi bi-search"></i>
                            <p>
                                {busqueda
                                    ? "No se encontraron pacientes."
                                    : "No hay mascotas registradas."}
                            </p>
                        </div>

                    )}

                </div>
            </aside>
            </div>

            {/* PANEL DERECHO: HISTORIA CLÍNICA */}
            <div className="col-12 col-lg-8 col-xl-8 h-100">
                <main className={`${styles.historyPanel} h-100`}>
                    {!pacienteSeleccionado ? (
                    <div
                        className={`${styles.emptyHistory} d-flex flex-column align-items-center justify-content-center h-100`}
                        >
                        <div className={styles.emptyIcon}>
                            <i className="bi bi-file-earmark-medical"></i>
                        </div>

                        <h4>Selecciona un paciente</h4>

                        <p>
                        Elige una mascota del listado para consultar su historia
                        clínica completa.
                        </p>
                    </div>
                    ) : (
                    <div className={`${styles.historyContent} h-100`}>
                        {/* ENCABEZADO DEL PACIENTE */}
                        <div className={`${styles.historyHeader} d-flex align-items-center justify-content-between gap-3`}>
                            <div className={`${styles.historyPatientProfile} d-flex align-items-center gap-3`} >
                                <div className={styles.historyPatientImage}>
                                    {pacienteSeleccionado.imagen ? (
                                        <img
                                        src={pacienteSeleccionado.imagen}
                                        alt={pacienteSeleccionado.nombre}
                                        />
                                    ) : (
                                        <i className="bi bi-heart-pulse-fill"></i>
                                    )}
                                </div>

                                <div className={styles.patientInformation}>
                                    <div>
                                        <h3>
                                            {pacienteSeleccionado.nombre}
                                            <p>{pacienteSeleccionado.especie}</p>
                                        </h3>

                                        <p>
                                            {pacienteSeleccionado.raza}
                                            {" ° "}
                                            {pacienteSeleccionado.sexo}
                                        </p>
                                    </div>

                                    <div className={styles.patientOwner}>
                                        <i className="bi bi-people"></i>

                                        <div className={styles.patientOwnerInfo}>
                                            <strong>{pacienteSeleccionado.propietario}</strong>
                                            <span>{pacienteSeleccionado.telefono || "Teléfono no registrado"}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* HISTORIAL DE CONSULTAS */}
                        <section className={styles.consultationsSection}>
                            <div className={styles.historyTabs}>
                                <div
                                    className={`${styles.historyTab} ${seccionActiva === "consultas" ? styles.activeTab : ""}`}
                                    onClick={() => setSeccionActiva("consultas")}
                                >
                                    <i className="bi bi-clipboard2-pulse"></i>
                                    <span>Consultas</span>
                                </div>

                                <div
                                    className={`${styles.historyTab} ${seccionActiva === "vacunas" ? styles.activeTab : ""}`}
                                    onClick={() => setSeccionActiva("vacunas")}
                                >
                                    <i className="bi bi-eyedropper"></i>
                                    <span>Vacunas</span>
                                </div>

                                <div
                                    className={`${styles.historyTab} ${seccionActiva === "tratamientos" ? styles.activeTab : ""}`}
                                    onClick={() => setSeccionActiva("tratamientos")}
                                >
                                    <i className="bi bi-activity"></i>
                                    <span>Tratamientos</span>
                                </div>

                                <div
                                    className={`${styles.historyTab} ${seccionActiva === "hospitalizacion" ? styles.activeTab : ""}`}
                                    onClick={() => setSeccionActiva("hospitalizacion")}
                                >
                                    <i className="bi bi-hospital"></i>
                                    <span>Hospitalización</span>
                                </div>
                            </div>

                            {/* Contenido de cada pestaña */}
                            {seccionActiva === "consultas" && (
                                <Consultations pacienteSeleccionado={pacienteSeleccionado} />
                            )}

                            {seccionActiva === "vacunas" && (
                                <Vaccines pacienteSeleccionado={pacienteSeleccionado} />
                            )}

                            {seccionActiva === "tratamientos" && (
                                <Treatments pacienteSeleccionado={pacienteSeleccionado} />
                            )}

                            {seccionActiva === "hospitalizacion" && (
                                <Hospitalization pacienteSeleccionado={pacienteSeleccionado} />
                            )}
                        </section>
                    </div>
                    )}
                </main>
            </div>
        </div>
        </div>
    );
    };

    export default MedicalHistory;
