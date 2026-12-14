
import React, { useEffect } from "react";
import styles from "./view_pet.module.css";

const formatearFecha = (fecha) => {
    if (!fecha) return "No registrada";

    const fechaLocal = new Date(`${fecha}T00:00:00`);

    if (Number.isNaN(fechaLocal.getTime())) return "No registrada";

    return fechaLocal.toLocaleDateString("es-CO", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
};

const ViewPet = ({ paciente, cerrar }) => {
    useEffect(() => {
        const manejarEscape = (evento) => {
            if (evento.key === "Escape") cerrar();
        };

        document.addEventListener("keydown", manejarEscape);

        return () => {
            document.removeEventListener("keydown", manejarEscape);
        };
    }, [cerrar]);

    if (!paciente) return null;

    const propietario = paciente.datosPropietario;

    return (
        <div
            className={`${styles.detailOverlay} d-flex justify-content-center align-items-center`}
            onClick={cerrar}
        >
            <div
                className={`${styles.detailModal} modal-content`}
                onClick={(evento) => evento.stopPropagation()}
            >
                {/* Encabezado */}
                <div className={`${styles.detailHeader} modal-header`}>
                    <div className={`${styles.detailHeaderText} flex-grow-1`}>
                        <h4>Información del paciente</h4>
                        <p>Consulta los datos registrados de tu mascota</p>
                    </div>

                    <div className={styles.headerImageContainer}>
                        <img
                            src="/images/perro_y_gato.png"
                            alt="Imagen de mascotas"
                            className={styles.headerImage}
                        />
                    </div>
                </div>

                {/* Contenido */}
                <div className={styles.detailBody}>

                    {/* Información de la mascota */}
                    <section className={styles.detailSection}>
                        <div className={styles.detailSectionTitle}>
                            <i className="bi bi-heart-pulse"></i>
                            <h5>Información de la mascota</h5>
                        </div>

                        {/* Perfil de la mascota */}
                        <div className={`${styles.detailPetProfile} row align-items-center g-3`}>
                            <div className="col-auto">
                                <div className={styles.detailPetImage}>
                                    {paciente.imagen ? (
                                        <img
                                            src={paciente.imagen}
                                            alt={paciente.nombre}
                                            onError={(evento) => {
                                                evento.currentTarget.style.display = "none";
                                            }}
                                        />
                                    ) : (
                                        <i className="bi bi-heart-pulse-fill"></i>
                                    )}
                                </div>
                            </div>

                            <div className="col">
                                <h3>{paciente.nombre}</h3>
                                <h6>{paciente.raza || "No especificada"}</h6>

                                <div className="d-flex align-items-center gap-2">
                                    <span>
                                        {paciente.especie || "Especie no registrada"}
                                    </span>

                                    <span>
                                        {paciente.sexo || "No registrado"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Datos de la mascota */}
                        <div className="row g-3 mt-1">
                            <div className="col-12 col-sm-6">
                                <div className={styles.detailField}>
                                    <span>Fecha de nacimiento</span>
                                    <strong>
                                        {formatearFecha(paciente.fechaNacimiento)}
                                    </strong>
                                </div>
                            </div>

                            <div className="col-12 col-sm-6">
                                <div className={styles.detailField}>
                                    <span>Peso</span>
                                    <strong>
                                        {paciente.peso !== null &&
                                        paciente.peso !== undefined &&
                                        paciente.peso !== ""
                                            ? `${paciente.peso} kg`
                                            : "No registrado"}
                                    </strong>
                                </div>
                            </div>

                            <div className="col-12 col-sm-6">
                                <div className={styles.detailField}>
                                    <span>Fecha de ingreso</span>
                                    <strong>
                                        {formatearFecha(paciente.fechaIngreso)}
                                    </strong>
                                </div>
                            </div>

                            <div className="col-12 col-sm-6">
                                <div className={styles.detailField}>
                                    <span>Identificación del paciente</span>
                                    <strong>#{paciente.id}</strong>
                                </div>
                            </div>
                        </div>

                        <div className={styles.detailCharacteristics}>
                            <span>Características particulares</span>
                            <p>
                                {paciente.caracteristicas ||
                                    "No se registraron características particulares."}
                            </p>
                        </div>
                    </section>

                    {/* Información del propietario */}
                    <section className={styles.detailSection}>
                        <div className={styles.detailSectionTitle}>
                            <i className="bi bi-person-heart"></i>
                            <h5>Información del propietario</h5>
                        </div>

                        {propietario ? (
                            <div className="row g-3">

                                {/* Tipo de identificación */}
                                <div className="col-12 col-sm-6">
                                    <div className={styles.detailField}>
                                        <span>Tipo de identificación</span>
                                        <strong>
                                            {propietario.tipo_identificacion || "No registrado"}
                                        </strong>
                                    </div>
                                </div>

                                {/* Número de identificación */}
                                <div className="col-12 col-sm-6">
                                    <div className={styles.detailField}>
                                        <span>Número de identificación</span>
                                        <strong>
                                            {propietario.numero_identificacion || "No registrado"}
                                        </strong>
                                    </div>
                                </div>

                                {/* Nombres */}
                                <div className="col-12 col-sm-6">
                                    <div className={styles.detailField}>
                                        <span>Nombres</span>
                                        <strong>
                                            {propietario.nombres || "No registrados"}
                                        </strong>
                                    </div>
                                </div>

                                {/* Apellidos */}
                                <div className="col-12 col-sm-6">
                                    <div className={styles.detailField}>
                                        <span>Apellidos</span>
                                        <strong>
                                            {propietario.apellidos || "No registrados"}
                                        </strong>
                                    </div>
                                </div>

                                {/* Teléfono */}
                                <div className="col-12 col-sm-6">
                                    <div className={styles.detailField}>
                                        <span>Teléfono</span>
                                        <strong>
                                            {propietario.telefono || "No registrado"}
                                        </strong>
                                    </div>
                                </div>

                                {/* Profesión */}
                                <div className="col-12 col-sm-6">
                                    <div className={styles.detailField}>
                                        <span>Profesión</span>
                                        <strong>
                                            {propietario.profesion || "No especificada"}
                                        </strong>
                                    </div>
                                </div>

                                {/* Dirección */}
                                <div className="col-12">
                                    <div className={styles.detailField}>
                                        <span>Dirección</span>
                                        <strong>
                                            {propietario.direccion || "No registrada"}
                                        </strong>
                                    </div>
                                </div>

                            </div>
                        ) : (
                            <p className={styles.detailNoOwner}>
                                No hay información del propietario registrada.
                            </p>
                        )}
                    </section>
                </div>

                {/* Pie del modal */}
                <div className={`${styles.detailFooter} d-flex align-items-center justify-content-between`}>
                    <span>
                        <i className="bi bi-info-circle"></i>
                        Información de solo lectura
                    </span>

                    <button type="button" onClick={cerrar}>
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ViewPet;
