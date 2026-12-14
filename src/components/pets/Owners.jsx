import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styles from "./owners.module.css";
import ViewPet from "./ViewPet";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const Owners = () => {
    const [propietarios, setPropietarios] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(false);
    const [propietarioSeleccionado, setPropietarioSeleccionado] = useState(null);

    const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);
    const [cargandoPaciente, setCargandoPaciente] = useState(false);

    // Consultar propietarios y sus mascotas.
    useEffect(() => {
        const obtenerPropietarios = async () => {
            try {
                setCargando(true);
                setError(false);

                const respuesta = await fetch(`${API_URL}/owners/`);

                if (!respuesta.ok) {
                    throw new Error("Error al consultar los propietarios.");
                }

                const datos = await respuesta.json();
                setPropietarios(datos);

            } catch (error) {
                console.error("Error al cargar propietarios:", error);
                setError(true);
            } finally {
                setCargando(false);
            }
        };

        obtenerPropietarios();
    }, []);

    // Filtrar propietarios.
    const propietariosFiltrados = propietarios.filter((propietario) => {
        const texto = busqueda.toLowerCase();

        return [
            propietario.nombres,
            propietario.apellidos,
            propietario.tipo_identificacion,
            propietario.numero_identificacion,
            propietario.telefono,
            propietario.direccion
        ].some((dato) =>
            String(dato || "").toLowerCase().includes(texto)
        );
    });

    const verPaciente = async (idMascota) => {
        try {
            setCargandoPaciente(true);

            const respuesta = await fetch(`${API_URL}/pets/${idMascota}`);

            if (!respuesta.ok) {
                throw new Error("No fue posible consultar la información del paciente.");
            }

            const paciente = await respuesta.json();

            // Adaptar la respuesta al formato que utiliza ViewPet.jsx.
            const pacienteAdaptado = {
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

                datosPropietario: paciente.propietario || null,

                datosOriginales: paciente
            };

            setPropietarioSeleccionado(null);
            setPacienteSeleccionado(pacienteAdaptado);

        } catch (error) {
            console.error("Error al consultar la mascota:", error);
            alert("No fue posible consultar la información de la mascota.");
        } finally {
            setCargandoPaciente(false);
        }
    };

    return (
        <div className={styles.propietarios}>

            {/* Búsqueda y navegación */}
            <div className={styles.topActions}>

                <div className={styles.searchContainer}>
                    <i className={`bi bi-search ${styles.searchIcon}`}></i>

                    <input
                        type="text"
                        className={styles.searchInput}
                        placeholder="Buscar por nombre o identificación"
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

                <Link to="/pets" className={styles.backButton}>
                    <i className="bi bi-arrow-left"></i>
                    Volver a pacientes
                </Link>

            </div>

            {/* Cantidad de propietarios */}
            <div className={styles.tableHeader}>
                <span>
                    {propietarios.length} propietarios registrados
                </span>
            </div>

            {/* Tabla de propietarios */}
            <div className={styles.tableContainer}>

                {cargando ? (

                    <div className={styles.emptyState}>
                        <div className="spinner-border" role="status"></div>
                        <h5>Cargando propietarios...</h5>
                        <p>Consultando los registros de la base de datos.</p>
                    </div>

                ) : error ? (

                    <div className={styles.emptyState}>
                        <i className="bi bi-exclamation-circle"></i>
                        <h5>No fue posible cargar los propietarios</h5>
                        <p>
                            Verifica la conexión con el servidor e inténtalo
                            nuevamente.
                        </p>

                        <button
                            type="button"
                            className={styles.retryButton}
                            onClick={() => window.location.reload()}
                        >
                            <i className="bi bi-arrow-clockwise"></i>
                            Reintentar
                        </button>
                    </div>

                ) : propietarios.length === 0 ? (

                    <div className={styles.emptyState}>
                        <i className="bi bi-people"></i>
                        <h5>No hay propietarios registrados</h5>
                        <p>
                            Los propietarios aparecerán aquí cuando registres
                            pacientes en Aivory.
                        </p>
                    </div>

                ) : propietariosFiltrados.length === 0 ? (

                    <div className={styles.emptyState}>
                        <i className="bi bi-search"></i>
                        <h5>No se encontraron propietarios</h5>
                        <p>
                            Intenta buscar con otro nombre, identificación
                            o número de teléfono.
                        </p>
                    </div>

                ) : (

                    <div className="table-responsive">
                        <table className={`table align-middle ${styles.ownerTable}`}>

                            <thead>
                                <tr>
                                    <th>Nombre completo</th>
                                    <th>Identificación</th>
                                    <th>Teléfono</th>
                                    <th>Dirección</th>
                                    <th>Profesión</th>
                                    <th>Mascotas registradas</th>
                                    <th>Ver mascotas</th>
                                </tr>
                            </thead>

                            <tbody>
                                {propietariosFiltrados.map((propietario) => (
                                    <tr key={propietario.numero_identificacion}>

                                        <td>
                                            <div className={styles.ownerName}>
                                                <div className={styles.ownerIcon}>
                                                    <i className="bi bi-person"></i>
                                                </div>

                                                <strong>
                                                    {propietario.nombres}{" "}
                                                    {propietario.apellidos}
                                                </strong>
                                            </div>
                                        </td>

                                        <td>
                                            {propietario.tipo_identificacion}{" "}
                                            {propietario.numero_identificacion}
                                        </td>

                                        <td>{propietario.telefono}</td>

                                        <td>
                                            {propietario.direccion || "No registrada"}
                                        </td>

                                        <td>
                                            {propietario.profesion || "No especificada"}
                                        </td>

                                        {/* Cantidad de mascotas */}
                                        <td>
                                            <span className={styles.petCount}>
                                                <i className="bi bi-paw"></i>
                                                {propietario.mascotas?.length || 0}
                                            </span>
                                        </td>

                                        {/* Ver mascotas */}
                                        <td>
                                            <div className={styles.actionButtons}>
                                                <button
                                                    type="button"
                                                    className={styles.viewButton}
                                                    title="Ver mascotas del propietario"
                                                    onClick={() => setPropietarioSeleccionado(propietario)}
                                                >
                                                    <i className="bi bi-eye"></i>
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

            {/* Modal para visualizar mascotas */}
            {propietarioSeleccionado && (
                <div
                    className={styles.modalOverlay}
                    onClick={() => setPropietarioSeleccionado(null)}
                >
                    <div
                        className={styles.modalContent}
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="tituloMascotas"
                    >

                        <div className={styles.modalHeader}>
                            <div>
                                <h5 id="tituloMascotas">Mascotas del propietario</h5>
                                <p>
                                    {propietarioSeleccionado.nombres}{" "}
                                    {propietarioSeleccionado.apellidos}
                                </p>
                            </div>

                            <button
                                type="button"
                                className={styles.closeModal}
                                onClick={() => setPropietarioSeleccionado(null)}
                                aria-label="Cerrar"
                            >
                                <i className="bi bi-x-lg"></i>
                            </button>
                        </div>

                        <div className={styles.modalBody}>

                            <div className={styles.ownerModalInfo}>
                                <div>
                                    <span>Identificación</span>
                                    <strong>
                                        {propietarioSeleccionado.tipo_identificacion}{" "}
                                        {propietarioSeleccionado.numero_identificacion}
                                    </strong>
                                </div>

                                <div>
                                    <span>Teléfono</span>
                                    <strong>
                                        {propietarioSeleccionado.telefono}
                                    </strong>
                                </div>
                            </div>

                            <div className={styles.modalPetHeading}>
                                <strong>Mascotas registradas</strong>

                                <span>
                                    {propietarioSeleccionado.mascotas?.length || 0} mascotas
                                </span>
                            </div>

                            {propietarioSeleccionado.mascotas?.length > 0 ? (

                                <div className={styles.modalPetList}>
                                    {propietarioSeleccionado.mascotas.map((mascota) => (
                                        <div
                                            className={styles.modalPetItem}
                                            key={mascota.id_mascota}
                                        >
                                            <div className={styles.modalPetIcon}>
                                                <i className="bi bi-heart-pulse"></i>
                                            </div>

                                            <div className={styles.modalPetData}>
                                                <strong>{mascota.nombre}</strong>

                                                <span>
                                                    {mascota.especie} ·{" "}
                                                    {mascota.raza || "Raza no especificada"}
                                                </span>
                                            </div>

                                            <span className={styles.petSex}>
                                                {mascota.sexo}
                                            </span>

                                            <button
                                                type="button"
                                                className={styles.viewPetButton}
                                                title="Visualizar paciente"
                                                onClick={() => verPaciente(mascota.id_mascota)}
                                                disabled={cargandoPaciente}
                                            >
                                                {cargandoPaciente ? (
                                                    <span className="spinner-border spinner-border-sm"></span>
                                                ) : (
                                                    <i className="bi bi-eye"></i>
                                                )}
                                            </button>
                                        </div>
                                    ))}
                                </div>

                            ) : (

                                <div className={styles.noPets}>
                                    <i className="bi bi-paw"></i>
                                    <strong>Sin mascotas registradas</strong>
                                    <p>
                                        Este propietario todavía no tiene
                                        mascotas asociadas.
                                    </p>
                                </div>

                            )}

                        </div>

                        <div className={styles.modalFooter}>
                            <button
                                type="button"
                                onClick={() => setPropietarioSeleccionado(null)}
                            >
                                Cerrar
                            </button>
                        </div>

                    </div>
                </div>
            )}
            {/* Ventana de visualización del paciente */}
            {pacienteSeleccionado && (
                <ViewPet
                    paciente={pacienteSeleccionado}
                    cerrar={() => setPacienteSeleccionado(null)}
                />
            )}
        </div>
    );
};

export default Owners;