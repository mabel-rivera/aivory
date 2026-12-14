
import React, { useEffect, useState } from "react";
import styles from "./pets.module.css";
import RegisterPet from "./RegisterPet";
import ViewPet from "./ViewPet";
import { Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Adaptar la respuesta del backend a los campos que utiliza la tabla.
const adaptarPaciente = (paciente) => ({
    id: paciente.id_mascota,
    nombre: paciente.nombre,
    especie: paciente.especie,
    raza: paciente.raza,
    sexo: paciente.sexo,
    fechaNacimiento: paciente.fecha_nacimiento,
    peso: paciente.peso,
    caracteristicas: paciente.caracteristicas,
    fechaIngreso: paciente.fecha_ingreso,
    imagen: paciente.imagen
        ? `${API_URL}${paciente.imagen}`
        : null,
    propietario: paciente.propietario
        ? `${paciente.propietario.nombres} ${paciente.propietario.apellidos}`.trim()
        : "Sin propietario",
    telefono: paciente.propietario?.telefono || "",
    // Datos completos del propietario para el modal de visualización.
    datosPropietario: paciente.propietario || null,

    // Conservar la respuesta original para el formulario de edición.
    datosOriginales: paciente
});

const Pets = () => {
    const [busqueda, setBusqueda] = useState("");
    const [mostrarModal, setMostrarModal] = useState(false);
    const [pacientes, setPacientes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);
    const [pacienteEditar, setPacienteEditar] = useState(null);
    const [filtroEspecie, setFiltroEspecie] = useState("Todas");

    // Consultar las mascotas registradas en la base de datos.
    useEffect(() => {
        const obtenerPacientes = async () => {
            try {
                const respuesta = await fetch(`${API_URL}/pets/`);

                if (!respuesta.ok) {
                    throw new Error("No fue posible obtener los pacientes.");
                }

                const datos = await respuesta.json();

                setPacientes(datos.map(adaptarPaciente));
            } catch (error) {
                console.error("Error al cargar los pacientes:", error);
                alert("No fue posible cargar los pacientes. Verifica la conexión con el servidor.");
            } finally {
                setCargando(false);
            }
        };

        obtenerPacientes();
    }, []);

    // Recibir el registro que acaba de guardar el backend.
    const registrarPaciente = (paciente) => {
        const pacienteAdaptado = adaptarPaciente(paciente);

        setPacientes((anteriores) => [
            pacienteAdaptado,
            ...anteriores
        ]);

        setMostrarModal(false);
    };

    
    const actualizarPaciente = (pacienteActualizado) => {
        const pacienteAdaptado = adaptarPaciente(pacienteActualizado);

        setPacientes((anteriores) =>
            anteriores.map((paciente) =>
                String(paciente.id) === String(pacienteAdaptado.id)
                    ? pacienteAdaptado
                    : paciente
            )
        );

        setPacienteEditar(null);
        setMostrarModal(false);
    };


    // Filtrar pacientes.
    const pacientesFiltrados = pacientes.filter((paciente) => {

        const texto = busqueda.toLowerCase().trim();

        const coincideBusqueda = [
            paciente.nombre,
            paciente.propietario,
            paciente.especie,
            paciente.raza,
            paciente.telefono,
            paciente.datosPropietario?.numero_identificacion
        ].some((dato) =>
            String(dato || "").toLowerCase().includes(texto)
        );

        const coincideEspecie =
            filtroEspecie === "Todas" ||
            paciente.especie?.toLowerCase() === filtroEspecie.toLowerCase();

        return coincideBusqueda && coincideEspecie;
    });

    return (
        <div className={styles.pacientes}>

            {/* Encabezado y búsqueda */}
            <div className={styles.topActions}>

                <div className={styles.searchContainer}>
                    <i className={`bi bi-search ${styles.searchIcon}`}></i>

                    <input
                        type="text"
                        className={styles.searchInput}
                        placeholder="Buscar por paciente o propietario..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />

                    {busqueda && (
                        <button
                            type="button"
                            className={styles.clearButton}
                            onClick={() => setBusqueda("")}
                            aria-label="Limpiar búsqueda"
                        >
                            <i className="bi bi-x-lg"></i>
                        </button>
                    )}
                </div>
                {/* Filtro por especie */}
                <div className={styles.speciesFilter}>
                    <i className={`bi bi-funnel ${styles.filterIcon}`}></i>

                    <select
                        value={filtroEspecie}
                        onChange={(e) => setFiltroEspecie(e.target.value)}
                        className={styles.speciesSelect}
                        aria-label="Filtrar pacientes por especie"
                    >
                        <option value="Todas">Todas las especies</option>
                        <option value="Canino">Caninos</option>
                        <option value="Felino">Felinos</option>
                        <option value="Conejo">Conejos</option>
                        <option value="Ave">Aves</option>
                        <option value="Otro">Otros</option>
                    </select>
                </div>

                <div className={styles.topButtons}>
                    <Link
                        to="/owners"
                        className={styles.ownersButton}
                    >
                        <i className="bi bi-people"></i>
                        Propietarios
                    </Link>

                    <button
                        type="button"
                        className={styles.newPatientButton}
                        onClick={() => {
                            setPacienteSeleccionado(null);
                            setPacienteEditar(null);
                            setMostrarModal(true);
                        }}
                    >
                        <i className="bi bi-plus-lg"></i>
                        Nuevo paciente
                    </button>
                </div>

            </div>

            <div className={styles.tableHeader}>
                <span>{pacientes.length} pacientes registrados</span>
            </div>

            {/* Tabla de pacientes */}
            <div className={styles.tableContainer}>

                {cargando ? (

                    <div className={styles.emptyState}>
                        <i className="bi bi-arrow-repeat"></i>
                        <h5>Cargando pacientes...</h5>
                        <p>Consultando los registros de la base de datos.</p>
                    </div>

                ) : pacientes.length === 0 ? (

                    <div className={styles.emptyState}>
                        <i className="bi bi-clipboard2-heart"></i>

                        <h5>No hay pacientes registrados</h5>

                        <p>
                            Todavía no tienes pacientes registrados en el sistema.
                        </p>
                    </div>

                ) : pacientesFiltrados.length === 0 ? (

                    <div className={styles.emptyState}>
                        <i className="bi bi-search"></i>

                        <h5>No se encontraron pacientes</h5>

                        <p>
                            Intenta buscar con otro nombre o identificación.
                        </p>
                    </div>

                ) : (

                    <div className="table-responsive">
                        <table className={`table align-middle ${styles.patientTable}`}>
                            <thead>
                                <tr>
                                    <th>Nombre</th>
                                    <th>Especie</th>
                                    <th>Raza</th>
                                    <th>Sexo</th>
                                    <th>Propietario</th>
                                    <th>Teléfono</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {pacientesFiltrados.map((paciente) => (
                                    <tr key={paciente.id}>
                                        <td>
                                            <div className={styles.patientName}>
                                                <div className={styles.petIcon}>
                                                    {paciente.imagen ? (
                                                        <img
                                                            src={paciente.imagen}
                                                            alt={paciente.nombre}
                                                        />
                                                    ) : (
                                                        <i className="bi bi-heart-pulse-fill"></i>
                                                    )}
                                                </div>

                                                <strong>{paciente.nombre}</strong>
                                            </div>
                                        </td>

                                        <td>{paciente.especie}</td>
                                        <td>{paciente.raza || "No especificada"}</td>
                                        <td>{paciente.sexo}</td>
                                        <td>{paciente.propietario}</td>
                                        <td>{paciente.telefono}</td>
                                        {/* Acciones */}
                                        <td>
                                            <div className={styles.actionButtons}>

                                                {/* Visualizar */}
                                                <button
                                                    type="button"
                                                    className={styles.viewButton}
                                                    title="Visualizar mascota"
                                                    onClick={() => setPacienteSeleccionado(paciente)}
                                                >
                                                    <i className="bi bi-eye"></i>
                                                </button>

                                                {/* Editar */}
                                                <button
                                                    type="button"
                                                    className={styles.editButton}
                                                    title="Editar mascota"
                                                    onClick={() => {
                                                        setPacienteSeleccionado(null);
                                                        setPacienteEditar(paciente.datosOriginales);
                                                        setMostrarModal(true);
                                                    }}
                                                >
                                                    <i className="bi bi-pencil-square"></i>
                                                </button>

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

            </div>

            {/* Modal de registro */}
            {mostrarModal && (
                <RegisterPet
                    cerrar={() => {
                        setMostrarModal(false);
                        setPacienteEditar(null);
                    }}
                    registrar={
                        pacienteEditar
                            ? actualizarPaciente
                            : registrarPaciente
                    }
                    paciente={pacienteEditar}
                    modo={pacienteEditar ? "editar" : "crear"}
                />
            )}

            {pacienteSeleccionado && (
                <ViewPet
                    paciente={pacienteSeleccionado}
                    cerrar={() => setPacienteSeleccionado(null)}
                />
            )}

        </div>
    );
};

export default Pets;
