
import React, { useEffect, useState } from "react";
import styles from "./new_consultation.module.css";
import RegisterConsultation from "./registerConsultation/RegisterConsultation";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const consultasEjemplo = [
    {
        id: 1,
        mascota: "Max",
        raza: "Golden Retriever",
        motivo: "Control general",
        fecha: "2024-05-20"
    },
    {
        id: 2,
        mascota: "Luna",
        raza: "Persa",
        motivo: "Control de vacunación",
        fecha: "2024-05-22"
    },
    {
        id: 3,
        mascota: "Rocky",
        raza: "Bulldog Francés",
        motivo: "Revisión dermatológica",
        fecha: "2024-05-25"
    }
];

const NewConsultation = () => {
    const [busqueda, setBusqueda] = useState("");
    const [modalAbierto, setModalAbierto] = useState(false);

    // Pacientes reales obtenidos desde FastAPI
    const [pacientes, setPacientes] = useState([]);
    const [cargandoPacientes, setCargandoPacientes] = useState(false);
    const [errorPacientes, setErrorPacientes] = useState("");

    // Consultar pacientes al cargar la pantalla
    useEffect(() => {
        const controller = new AbortController();

        const cargarPacientes = async () => {
            try {
                setCargandoPacientes(true);
                setErrorPacientes("");

                const respuesta = await fetch(`${API_URL}/pets/`, {
                    signal: controller.signal
                });

                if (!respuesta.ok) {
                    throw new Error("No fue posible obtener los pacientes.");
                }

                const datos = await respuesta.json();

                setPacientes(Array.isArray(datos) ? datos : []);

            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Error al cargar pacientes:", error);
                    setErrorPacientes(error.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCargandoPacientes(false);
                }
            }
        };

        cargarPacientes();

        return () => controller.abort();
    }, []);

    const consultasFiltradas = consultasEjemplo.filter((consulta) =>
        `${consulta.mascota} ${consulta.raza} ${consulta.motivo}`
            .toLowerCase()
            .includes(busqueda.toLowerCase())
    );

    return (
        <div className="container-fluid py-2">

            {/* BARRA SUPERIOR */}
            <div className="d-flex align-items-center gap-3">

                {/* BUSCADOR */}
                <div className={`${styles.searchContainer} d-flex align-items-center flex-grow-1`}>
                    <i className="bi bi-search"></i>

                    <input
                        type="text"
                        placeholder="Buscar consultas por nombre de paciente o propietario..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </div>

                {/* BOTÓN NUEVA CONSULTA */}
                <button
                    type="button"
                    className={`${styles.newConsultationButton} d-flex align-items-center gap-2`}
                    onClick={() => setModalAbierto(true)}
                >
                    <i className="bi bi-plus-lg"></i>
                    Nueva consulta
                </button>

            </div>

            {/* MENSAJES DE ESTADO */}
            {cargandoPacientes && (
                <p className="mt-2 small text-secondary">
                    Cargando pacientes...
                </p>
            )}

            {errorPacientes && (
                <p className="mt-2 small text-danger">
                    {errorPacientes}
                </p>
            )}

            {/* LISTADO GENERAL */}
            <div className={`${styles.consultationsContainer} card`}>

                <div className={`${styles.consultationsCount} card-header`}>
                    {consultasFiltradas.length} CONSULTAS
                </div>

                <div className={styles.consultationsScroll}>

                    {consultasFiltradas.length > 0 ? (

                        <div className="list-group list-group-flush">

                            {consultasFiltradas.map((consulta) => (
                                <div
                                    className={`${styles.consultationItem} list-group-item d-flex align-items-center gap-3`}
                                    key={consulta.id}
                                >

                                    <div className={`${styles.petInitial} rounded-circle d-flex align-items-center justify-content-center flex-shrink-0`}>
                                        {consulta.mascota.charAt(0)}
                                    </div>

                                    <div className="d-flex flex-column">

                                        <div className={styles.consultationPet}>
                                            <strong>{consulta.mascota}</strong>
                                            <span> — {consulta.raza}</span>
                                        </div>

                                        <p className="mb-1">
                                            {consulta.motivo}
                                        </p>

                                        <span className={`${styles.consultationDate} d-flex align-items-center gap-2`}>
                                            <i className="bi bi-calendar3"></i>
                                            {consulta.fecha}
                                        </span>

                                    </div>

                                </div>
                            ))}

                        </div>

                    ) : (

                        <div className={`${styles.emptyConsultations} d-flex flex-column align-items-center justify-content-center text-center`}>
                            <i className="bi bi-clipboard2-search"></i>
                            <h5>No se encontraron consultas</h5>
                            <p>Intenta realizar otra búsqueda.</p>
                        </div>

                    )}

                </div>
            </div>

            {/* MODAL DE REGISTRO */}
            <RegisterConsultation
                abierto={modalAbierto}
                onCerrar={() => setModalAbierto(false)}
                pacientes={pacientes}
            />

        </div>
    );
};

export default NewConsultation;
