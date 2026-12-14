
import React, { useEffect, useState } from "react";
import styles from "./register-pet.module.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";


const crearFormularioInicial = () => ({
    nombre: "",
    especie: "",
    raza: "",
    sexo: "",
    fechaNacimiento: "",
    peso: "",
    caracteristicas: "",

    tipo_identificacion: "",
    numero_identificacion: "",

    nombres: "",
    apellido: "",
    direccion: "",
    telefono: "",
    profesion: "",

    fechaIngreso: new Date().toLocaleDateString("en-CA")
});

const RegisterPet = ({ cerrar,
    registrar,
    paciente = null,
    modo = "crear" }) => {
    const [nuevo, setNuevo] = useState(crearFormularioInicial);
    const [imagenMascota, setImagenMascota] = useState(null);
    const [archivoImagen, setArchivoImagen] = useState(null);
    const [guardando, setGuardando] = useState(false);
    const [buscandoPropietario, setBuscandoPropietario] = useState(false);
    const [estadoPropietario, setEstadoPropietario] = useState("");
    const [tipoEstadoPropietario, setTipoEstadoPropietario] = useState("");

    // Liberar las URL temporales de las imágenes.
    useEffect(() => {
        return () => {
            if (imagenMascota) {
                URL.revokeObjectURL(imagenMascota);
            }
        };
    }, [imagenMascota]);

    
useEffect(() => {
    if (modo === "editar" && paciente) {
        const propietario = paciente.propietario;

        setNuevo({
            nombre: paciente.nombre || "",
            especie: paciente.especie || "",
            raza: paciente.raza || "",
            sexo: paciente.sexo || "",

            fechaNacimiento:
                paciente.fechaNacimiento ||
                paciente.fecha_nacimiento ||
                "",

            peso: paciente.peso ?? "",
            caracteristicas: paciente.caracteristicas || "",

            tipo_identificacion:
                propietario && typeof propietario === "object"
                    ? propietario.tipo_identificacion || ""
                    : paciente.tipo_identificacion || "",

            numero_identificacion:
                propietario && typeof propietario === "object"
                    ? propietario.numero_identificacion || ""
                    : paciente.numero_identificacion || "",

            nombres:
                propietario && typeof propietario === "object"
                    ? propietario.nombres || ""
                    : paciente.nombres || "",

            apellido:
                propietario && typeof propietario === "object"
                    ? propietario.apellidos || ""
                    : paciente.apellido || "",

            direccion:
                propietario && typeof propietario === "object"
                    ? propietario.direccion || ""
                    : paciente.direccion || "",

            telefono:
                propietario && typeof propietario === "object"
                    ? propietario.telefono || ""
                    : paciente.telefono || "",

            profesion:
                propietario && typeof propietario === "object"
                    ? propietario.profesion || ""
                    : paciente.profesion || "",

            fechaIngreso:
                paciente.fechaIngreso ||
                paciente.fecha_ingreso ||
                ""
        });

        setImagenMascota(
            paciente.imagen
                ? paciente.imagen.startsWith("http")
                    ? paciente.imagen
                    : `${API_URL}${paciente.imagen}`
                : null
        );

        setArchivoImagen(null);
    } else {
        setNuevo(crearFormularioInicial());
        setImagenMascota(null);
        setArchivoImagen(null);
    }
}, [modo, paciente]);


    // Actualizar los campos del formulario.
    const manejarCambio = (e) => {
        const { name, value } = e.target;

        setNuevo((anterior) => ({
            ...anterior,
            [name]: value
        }));
    };

        // Limpiar los datos del propietario sin borrar su identificación.
    const limpiarDatosPropietario = () => {
        setNuevo((anterior) => ({
            ...anterior,
            nombres: "",
            apellido: "",
            direccion: "",
            telefono: "",
            profesion: ""
        }));
    };

    // Buscar propietario por número de identificación.
    const buscarPropietario = async () => {
        const numero = nuevo.numero_identificacion.trim();

        if (!numero) {
            setEstadoPropietario("Ingresa un número de identificación para buscar.");
            setTipoEstadoPropietario("error");
            return;
        }

        try {
            setBuscandoPropietario(true);
            setEstadoPropietario("");

            const respuesta = await fetch(
                `${API_URL}/owners/${encodeURIComponent(numero)}`
            );

            if (respuesta.status === 404) {
                limpiarDatosPropietario();

                setEstadoPropietario(
                    "No encontramos este propietario. Puedes registrar sus datos."
                );
                setTipoEstadoPropietario("nuevo");

                return;
            }

            if (!respuesta.ok) {
                throw new Error("No fue posible consultar el propietario.");
            }

            const propietario = await respuesta.json();

            // Completar automáticamente los datos encontrados.
            setNuevo((anterior) => ({
                ...anterior,
                tipo_identificacion: propietario.tipo_identificacion || "",
                numero_identificacion: propietario.numero_identificacion || numero,
                nombres: propietario.nombres || "",
                apellido: propietario.apellidos || "",
                direccion: propietario.direccion || "",
                telefono: propietario.telefono || "",
                profesion: propietario.profesion || ""
            }));

            setEstadoPropietario(
                `Propietario encontrado: ${propietario.nombres} ${propietario.apellidos}. Sus datos se han completado.`
            );

            setTipoEstadoPropietario("encontrado");

        } catch (error) {
            console.error("Error al buscar propietario:", error);

            setEstadoPropietario(
                "Ocurrió un error al consultar el propietario. Intenta nuevamente."
            );

            setTipoEstadoPropietario("error");

        } finally {
            setBuscandoPropietario(false);
        }
    };

    // Cuando cambia el documento, se invalida el resultado de la búsqueda anterior.
    const manejarCambioIdentificacion = (e) => {
        const valor = e.target.value;

        setNuevo((anterior) => ({
            ...anterior,
            numero_identificacion: valor,
            nombres: "",
            apellido: "",
            direccion: "",
            telefono: "",
            profesion: ""
        }));

        setEstadoPropietario("");
        setTipoEstadoPropietario("");
    };

    // Seleccionar la fotografía de la mascota.
    const manejarImagen = (e) => {
        const archivo = e.target.files[0];

        if (!archivo) return;

        if (!["image/jpeg", "image/png"].includes(archivo.type)) {
            alert("Selecciona una imagen en formato JPG o PNG.");
            e.target.value = "";
            return;
        }

        if (archivo.size > 5 * 1024 * 1024) {
            alert("La imagen no debe superar los 5 MB.");
            e.target.value = "";
            return;
        }

        setArchivoImagen(archivo);
        setImagenMascota(URL.createObjectURL(archivo));
    };

    // Enviar los datos al backend y registrar la mascota.
    
const manejarRegistro = async (e) => {
    e.preventDefault();

    if (guardando) return;

    setGuardando(true);

    try {
        const datosFormulario = new FormData();

        datosFormulario.append(
            "tipo_identificacion",
            nuevo.tipo_identificacion
        );

        datosFormulario.append(
            "numero_identificacion",
            nuevo.numero_identificacion.trim()
        );
        datosFormulario.append("nombre", nuevo.nombre.trim());
        datosFormulario.append("especie", nuevo.especie);
        datosFormulario.append("raza", nuevo.raza.trim());
        datosFormulario.append("sexo", nuevo.sexo);

        datosFormulario.append("nombres", nuevo.nombres.trim());
        datosFormulario.append("apellido", nuevo.apellido.trim());
        datosFormulario.append("direccion", nuevo.direccion.trim());
        datosFormulario.append("telefono", nuevo.telefono.trim());

        datosFormulario.append("fechaIngreso", nuevo.fechaIngreso);

        if (nuevo.fechaNacimiento) {
            datosFormulario.append(
                "fechaNacimiento",
                nuevo.fechaNacimiento
            );
        }

        if (nuevo.peso !== "" && nuevo.peso !== null) {
            datosFormulario.append("peso", nuevo.peso);
        }

        if (nuevo.caracteristicas.trim()) {
            datosFormulario.append(
                "caracteristicas",
                nuevo.caracteristicas.trim()
            );
        }

        if (nuevo.profesion.trim()) {
            datosFormulario.append(
                "profesion",
                nuevo.profesion.trim()
            );
        }

        if (archivoImagen) {
            datosFormulario.append("imagen", archivoImagen);
        }

        const esEdicion = modo === "editar";

        const idPaciente = paciente?.id_mascota ?? paciente?.id;

        if (esEdicion && !idPaciente) {
            throw new Error("No se encontró el identificador del paciente.");
        }

        const url = esEdicion
            ? `${API_URL}/pets/${idPaciente}`
            : `${API_URL}/pets/register`;

        const respuesta = await fetch(url, {
            method: esEdicion ? "PUT" : "POST",
            body: datosFormulario
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(
                resultado.detail ||
                "No fue posible guardar los cambios."
            );
        }

        registrar(resultado);

        cerrar();

    } catch (error) {
        console.error("Error al guardar el paciente:", error);

        alert(
            error.message ||
            "Ocurrió un error al guardar el paciente."
        );

    } finally {
        setGuardando(false);
    }
};


    return (
        <>
            <div
                className="modal-backdrop fade show"
                onClick={cerrar}
            ></div>

            <div
                className="modal fade show d-block"
                tabIndex="-1"
                role="dialog"
                aria-modal="true"
            >
                <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">

                    <div className={`modal-content ${styles.modalContent}`}>

                        {/* Encabezado */}
                        <div className={`modal-header ${styles.modalHeader}`}>
                            <div className={styles.headerText}>
                                <h5 className="modal-title">
                                    {modo === "editar"
                                        ? "Editar paciente"
                                        : "Registrar nuevo paciente"}
                                </h5>

                                <p>
                                    Completa la información de la mascota y su propietario.
                                </p>
                            </div>

                            <div className={styles.headerImageContainer}>
                                <img
                                    src="/images/medico_con_mascotas.png"
                                    alt="Ilustración veterinaria"
                                    className={styles.headerImage}
                                />
                            </div>
                        </div>

                        {/* Formulario */}
                        <form
                            onSubmit={manejarRegistro}
                            className={styles.modalForm}
                        >

                            <div className={`modal-body ${styles.modalBody}`}>

                                {/* Imagen de la mascota */}
                                <div className={styles.imageUploadContainer}>
                                    <label
                                        htmlFor="imagenMascota"
                                        className={styles.imageUpload}
                                    >
                                        {imagenMascota ? (
                                            <img
                                                src={imagenMascota}
                                                alt="Fotografía de la mascota"
                                                className={styles.petImagePreview}
                                            />
                                        ) : (
                                            <div className={styles.imagePlaceholder}>
                                                <i className="bi bi-camera-fill"></i>
                                                <span>Agregar fotografía</span>
                                            </div>
                                        )}
                                    </label>

                                    <input
                                        type="file"
                                        id="imagenMascota"
                                        accept="image/jpeg,image/png"
                                        onChange={manejarImagen}
                                        hidden
                                    />
                                </div>

                                {/* Información de la mascota */}
                                <div className={styles.formSection}>

                                    <h6>
                                        <i className="bi bi-heart-pulse me-2"></i>
                                        Información de la mascota
                                    </h6>

                                    <div className="row g-3">

                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Nombre
                                            </label>

                                            <input
                                                type="text"
                                                name="nombre"
                                                className="form-control"
                                                placeholder="Nombre de la mascota"
                                                value={nuevo.nombre}
                                                onChange={manejarCambio}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Especie
                                            </label>

                                            <select
                                                name="especie"
                                                className="form-select"
                                                value={nuevo.especie}
                                                onChange={manejarCambio}
                                                required
                                            >
                                                <option value="">Seleccionar especie</option>
                                                <option value="Canino">🐕 Canino</option>
                                                <option value="Felino">🐈‍⬛ Felino</option>
                                                <option value="Felino">🐇 Conejo</option>
                                                <option value="Ave">🦜 Ave</option>
                                                <option value="Otro">Otro</option>
                                            </select>
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Raza
                                            </label>

                                            <input
                                                type="text"
                                                name="raza"
                                                className="form-control"
                                                value={nuevo.raza}
                                                onChange={manejarCambio}
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Sexo
                                            </label>

                                            <select
                                                name="sexo"
                                                className="form-select"
                                                value={nuevo.sexo}
                                                onChange={manejarCambio}
                                                required
                                            >
                                                <option value="">Seleccionar sexo</option>
                                                <option value="Macho">Macho</option>
                                                <option value="Hembra">Hembra</option>
                                            </select>
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Fecha de nacimiento
                                            </label>

                                            <input
                                                type="date"
                                                name="fechaNacimiento"
                                                className="form-control"
                                                value={nuevo.fechaNacimiento}
                                                onChange={manejarCambio}
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Peso (kg)
                                            </label>

                                            <input
                                                type="number"
                                                name="peso"
                                                className="form-control"
                                                min="0.01"
                                                step="0.01"
                                                value={nuevo.peso}
                                                onChange={manejarCambio}
                                            />
                                        </div>

                                        <div className="col-md-12">
                                            <label className="form-label">
                                                Características especiales
                                            </label>

                                            <input
                                                type="text"
                                                name="caracteristicas"
                                                className="form-control"
                                                value={nuevo.caracteristicas}
                                                onChange={manejarCambio}
                                            />
                                        </div>

                                    </div>
                                </div>

                                {/* Información del propietario */}
                                <div className={styles.formSection}>

                                    <h6>
                                        <i className="bi bi-person me-2"></i>
                                        Información del propietario
                                    </h6>

                                    <div className="row g-3">
                                        
                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Tipo de identificación
                                            </label>

                                            <select
                                                name="tipo_identificacion"
                                                className="form-select"
                                                value={nuevo.tipo_identificacion}
                                                onChange={manejarCambio}
                                                required
                                            >
                                                <option value="">Seleccionar tipo</option>
                                                <option value="CC">Tarjeta de identidad</option>
                                                <option value="CC">Cédula de ciudadanía</option>
                                                <option value="CE">Cédula de extranjería</option>
                                                <option value="Otro">Otro</option>
                                            </select>
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Número de identificación
                                            </label>

                                            <div className="input-group">
                                                <input
                                                    type="text"
                                                    name="numero_identificacion"
                                                    className="form-control"
                                                    placeholder="Ingrese el número de identificación"
                                                    value={nuevo.numero_identificacion}
                                                    onChange={manejarCambioIdentificacion}
                                                    required
                                                />

                                                {modo === "crear" && (
                                                    <button
                                                        type="button"
                                                        className={styles.searchOwnerButton}
                                                        onClick={buscarPropietario}
                                                        disabled={buscandoPropietario}
                                                        title="Buscar propietario"
                                                    >
                                                        {buscandoPropietario ? (
                                                            <span className="spinner-border spinner-border-sm"></span>
                                                        ) : (
                                                            <>
                                                                <i className="bi bi-search"></i>
                                                                Buscar
                                                            </>
                                                        )}
                                                    </button>
                                                )}
                                            </div>

                                            {estadoPropietario && (
                                                <div
                                                    className={`${styles.ownerSearchMessage} ${
                                                        tipoEstadoPropietario === "encontrado"
                                                            ? styles.ownerFound
                                                            : tipoEstadoPropietario === "nuevo"
                                                                ? styles.ownerNew
                                                                : styles.ownerError
                                                    }`}
                                                >
                                                    <i
                                                        className={`bi ${
                                                            tipoEstadoPropietario === "encontrado"
                                                                ? "bi-check-circle-fill"
                                                                : tipoEstadoPropietario === "nuevo"
                                                                    ? "bi-info-circle-fill"
                                                                    : "bi-exclamation-circle-fill"
                                                        }`}
                                                    ></i>

                                                    {estadoPropietario}
                                                </div>
                                            )}
                                        </div>


                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Nombres
                                            </label>

                                            <input
                                                type="text"
                                                name="nombres"
                                                className="form-control"
                                                value={nuevo.nombres}
                                                onChange={manejarCambio}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Apellidos
                                            </label>

                                            <input
                                                type="text"
                                                name="apellido"
                                                className="form-control"
                                                value={nuevo.apellido}
                                                onChange={manejarCambio}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Dirección
                                            </label>

                                            <input
                                                type="text"
                                                name="direccion"
                                                className="form-control"
                                                value={nuevo.direccion}
                                                onChange={manejarCambio}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Teléfono
                                            </label>

                                            <input
                                                type="tel"
                                                name="telefono"
                                                className="form-control"
                                                value={nuevo.telefono}
                                                onChange={manejarCambio}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Profesión
                                            </label>

                                            <input
                                                type="text"
                                                name="profesion"
                                                className="form-control"
                                                value={nuevo.profesion}
                                                onChange={manejarCambio}
                                            />
                                        </div>

                                        <div className="col-12 col-md-6">
                                            <label className="form-label">
                                                Fecha de ingreso
                                            </label>

                                            <input
                                                type="date"
                                                className="form-control"
                                                value={nuevo.fechaIngreso}
                                                readOnly
                                            />
                                        </div>

                                    </div>
                                </div>

                            </div>

                            {/* Botones */}
                            <div className={`modal-footer ${styles.modalFooter}`}>

                                <button
                                    type="button"
                                    className={styles.cancelButton}
                                    onClick={cerrar}
                                    disabled={guardando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className={styles.saveButton}
                                    disabled={guardando}
                                >
                                    {guardando
                                        ? "Guardando..."
                                        : modo === "editar"
                                            ? "Guardar cambios"
                                            : "Guardar paciente"}
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            </div>
        </>
    );
};

export default RegisterPet;
