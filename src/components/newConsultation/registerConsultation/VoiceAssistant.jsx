
import React, { useEffect, useRef, useState } from "react";
import useVoiceAssistant from "./useVoiceAssistant";

import {
    camposValoracion,
    sistemasIniciales,
    comandosVoz
} from "./consultationSteps";

import styles from "./voice_assistant.module.css";

// =========================================
// NORMALIZAR TEXTO
// =========================================

const normalizar = (texto = "") =>
    texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[.,!?¿¡]/g, "")
        .trim()
        .replace(/\s+/g, " ");

const VoiceAssistant = ({
    datos,
    setDatos,
    onFinalizar,
    onVolver
}) => {

    const {
        escuchando,
        mensajeError,
        iniciarEscucha,
        detenerEscucha,
        hablar,
        detenerVoz
    } = useVoiceAssistant();

    // =========================================
    // ESTADOS DEL ASISTENTE
    // =========================================

    const [seccion, setSeccion] = useState("generales");
    const [indiceCampo, setIndiceCampo] = useState(0);

    const [sistemaActual, setSistemaActual] = useState(null);
    const [parteActual, setParteActual] = useState(null);

    const [respuestaTemporal, setRespuestaTemporal] = useState("");

    const [mensaje, setMensaje] = useState(
        "Vamos a registrar una nueva consulta."
    );

    const [pausado, setPausado] = useState(false);
    const [modoCorreccion, setModoCorreccion] = useState(false);

    // =========================================
    // REFERENCIAS
    // =========================================

    const procesarTextoRef = useRef(null);

    const pausadoRef = useRef(false);
    const seccionRef = useRef("generales");

    const indiceCampoRef = useRef(0);
    const sistemaActualRef = useRef(null);
    const parteActualRef = useRef(null);

    const modoCorreccionRef = useRef(false);
    const datosRef = useRef(datos);

    // Evita ejecutar la finalización más de una vez
    const finalizadoRef = useRef(false);

    // Mantener actualizados los datos recibidos del padre
    datosRef.current = datos;

    // =========================================
    // FUNCIONES PARA SINCRONIZAR ESTADOS
    // =========================================

    const cambiarSeccion = (valor) => {
        seccionRef.current = valor;
        setSeccion(valor);
    };

    const cambiarPausa = (valor) => {
        pausadoRef.current = valor;
        setPausado(valor);
    };

    const cambiarIndiceCampo = (valor) => {
        indiceCampoRef.current = valor;
        setIndiceCampo(valor);
    };

    const cambiarSistema = (valor) => {
        sistemaActualRef.current = valor;
        setSistemaActual(valor);
    };

    const cambiarParte = (valor) => {
        parteActualRef.current = valor;
        setParteActual(valor);
    };

    const cambiarCorreccion = (valor) => {
        modoCorreccionRef.current = valor;
        setModoCorreccion(valor);
    };

    const cambiarRespuestaTemporal = (valor) => {
        setRespuestaTemporal(valor);
    };

    const campo = camposValoracion[indiceCampo];

    // =========================================
    // SALUDO INICIAL
    // =========================================

    useEffect(() => {
        finalizadoRef.current = false;

        const temporizador = setTimeout(() => {
            if (finalizadoRef.current) return;

            hablar(
                "Vamos a registrar una nueva consulta. " +
                camposValoracion[0].pregunta
            );
        }, 400);

        return () => {
            clearTimeout(temporizador);
            detenerEscucha();
            detenerVoz();
        };
    }, []);

    // =========================================
    // VOLVER A SELECCIÓN DE MODALIDAD
    // =========================================

    const volverASeleccion = () => {
        if (finalizadoRef.current) return;

        detenerEscucha();
        detenerVoz();

        cambiarPausa(false);

        onVolver?.();
    };

    // =========================================
    // PAUSAR EL DICTADO
    // =========================================

    const pausarDictado = () => {
        if (pausadoRef.current || finalizadoRef.current) return;

        cambiarPausa(true);

        setMensaje(
            "Dictado en pausa. Di continuar cuando quieras reanudar."
        );

        hablar(
            "El dictado está en pausa. Di continuar para reanudar."
        );
    };

    // =========================================
    // REANUDAR EL DICTADO
    // =========================================

    const continuarDictado = () => {
        if (finalizadoRef.current) return;

        if (!pausadoRef.current) {
            setMensaje("El dictado ya está activo.");
            hablar("El dictado ya está activo.");
            return;
        }

        cambiarPausa(false);

        if (seccionRef.current === "esperandoGeneral") {
            cambiarSeccion("generales");
        }

        setMensaje(
            "Dictado reanudado. Puedes continuar hablando."
        );

        hablar("Dictado reanudado. Puedes continuar.");
    };

    // =========================================
    // PREGUNTAR UN CAMPO GENERAL
    // =========================================

    const preguntarCampo = (indice) => {
        if (finalizadoRef.current) return;

        const actual = camposValoracion[indice];

        if (!actual) {
            cambiarSeccion("sistemas");
            cambiarRespuestaTemporal("");

            const texto = "¿Qué sistema desea revisar?";

            setMensaje(texto);
            hablar(texto);

            return;
        }

        cambiarIndiceCampo(indice);
        cambiarRespuestaTemporal("");
        cambiarCorreccion(false);
        cambiarSeccion("generales");

        setMensaje(actual.pregunta);
        hablar(actual.pregunta);
    };

    // =========================================
    // GUARDAR RESPUESTA GENERAL
    // =========================================

    const guardarCampo = (texto) => {
        if (finalizadoRef.current) return;

        const campoActual =
            camposValoracion[indiceCampoRef.current];

        if (!campoActual) return;

        const correccion = modoCorreccionRef.current;

        const valorAnterior =
            datosRef.current[campoActual.id] || "";

        const nuevoValor = correccion
            ? texto
            : [valorAnterior, texto]
                .filter(Boolean)
                .join(" ")
                .trim();

        const nuevosDatos = {
            ...datosRef.current,
            [campoActual.id]: nuevoValor
        };

        datosRef.current = nuevosDatos;

        setDatos((anterior) => ({
            ...anterior,
            [campoActual.id]: nuevoValor
        }));

        cambiarRespuestaTemporal(nuevoValor);
        cambiarCorreccion(false);

        cambiarSeccion("esperandoGeneral");

        setMensaje("Respuesta recibida.");

        hablar("Información recibida.");
    };

    // =========================================
    // SELECCIONAR UN SISTEMA
    // =========================================

    const seleccionarSistema = (texto) => {
        if (finalizadoRef.current) return;

        const entrada = normalizar(texto);

        const sistema = sistemasIniciales.find(
            (item, index) =>
                entrada === String(index + 1) ||
                entrada === normalizar(item.nombre)
        );

        if (!sistema) {
            setMensaje(
                "No reconocí el sistema. Intente decir su nombre o número."
            );

            hablar(
                "No reconocí el sistema. Intente nuevamente."
            );

            return;
        }

        cambiarSistema(sistema);
        cambiarParte(null);
        cambiarSeccion("partes");

        const pregunta =
            `Sistema seleccionado: ${sistema.nombre}. ` +
            "¿Qué parte desea revisar?";

        setMensaje(pregunta);
        hablar(pregunta);
    };

    // =========================================
    // SELECCIONAR UNA PARTE
    // =========================================

    const seleccionarParte = (texto) => {
        if (finalizadoRef.current) return;

        const entrada = normalizar(texto);

        const sistema = sistemaActualRef.current;

        if (!sistema) return;

        const parte = sistema.partes.find(
            (item) =>
                normalizar(item.nombre) === entrada ||
                item.alias.some(
                    (alias) => normalizar(alias) === entrada
                )
        );

        if (!parte) {
            setMensaje(
                "No reconocí esa parte. Intente nuevamente."
            );

            hablar(
                "No reconocí esa parte. Intente nuevamente."
            );

            return;
        }

        cambiarParte(parte);
        cambiarRespuestaTemporal("");
        cambiarCorreccion(false);
        cambiarSeccion("descripcion");

        const pregunta =
            `Describa los hallazgos de ${parte.nombre}.`;

        setMensaje(pregunta);
        hablar(pregunta);
    };

    // =========================================
    // GUARDAR DESCRIPCIÓN DE UNA PARTE
    // =========================================

    const guardarParte = (texto) => {
        if (finalizadoRef.current) return;

        const sistema = sistemaActualRef.current;
        const parte = parteActualRef.current;

        if (!sistema || !parte) return;

        const correccion = modoCorreccionRef.current;

        const evaluacionesActuales =
            datosRef.current.evaluaciones || [];

        const indice = evaluacionesActuales.findIndex(
            (item) =>
                item.sistemaId === sistema.id &&
                item.parteId === parte.id
        );

        const valorAnterior =
            indice >= 0
                ? evaluacionesActuales[indice].valor
                : "";

        const nuevoValor = correccion
            ? texto
            : [valorAnterior, texto]
                .filter(Boolean)
                .join(" ")
                .trim();

        const registro = {
            sistemaId: sistema.id,
            sistemaNombre: sistema.nombre,
            parteId: parte.id,
            parteNombre: parte.nombre,
            valor: nuevoValor
        };

        const nuevasEvaluaciones = [
            ...evaluacionesActuales.filter(
                (item) =>
                    !(
                        item.sistemaId === sistema.id &&
                        item.parteId === parte.id
                    )
            ),
            registro
        ];

        datosRef.current = {
            ...datosRef.current,
            evaluaciones: nuevasEvaluaciones
        };

        setDatos((anterior) => ({
            ...anterior,
            evaluaciones: nuevasEvaluaciones
        }));

        cambiarRespuestaTemporal(nuevoValor);
        cambiarCorreccion(false);

        cambiarSeccion("comandos");

        setMensaje(
            "Descripción recibida. ¿Qué desea hacer ahora?"
        );

        hablar(
            "Descripción recibida. Diga siguiente para otra parte, " +
            "otro sistema o finalizar para terminar la revisión."
        );
    };

    // =========================================
    // RECONOCER COMANDOS DE VOZ
    // =========================================

    const obtenerComando = (texto) => {
        const entrada = normalizar(texto);

        // Comandos especiales de pausa
        if (entrada === "esperar") return "esperar";
        if (entrada === "continuar") return "continuar";

        // Comparar los demás comandos como frases completas
        for (const [nombre, alternativas] of Object.entries(comandosVoz)) {
            if (
                alternativas.some(
                    (comando) =>
                        entrada === normalizar(comando)
                )
            ) {
                return nombre;
            }
        }

        return null;
    };

    // =========================================
    // FINALIZAR REGISTRO
    // =========================================

    const finalizarRegistro = () => {
        // Evitar ejecuciones repetidas
        if (finalizadoRef.current) return;

        // Bloquear inmediatamente nuevos resultados
        finalizadoRef.current = true;

        // Detener micrófono y voz
        detenerEscucha();
        detenerVoz();

        cambiarPausa(false);

        // Pasar a la pantalla de revisión
        onFinalizar?.();
    };

    // =========================================
    // PROCESAR COMANDOS
    // =========================================

    const guardarComando = (comando) => {
        if (finalizadoRef.current) return;

        const seccionActual = seccionRef.current;
        const indiceActual = indiceCampoRef.current;

        const campoActual = camposValoracion[indiceActual];
        const parteActualLocal = parteActualRef.current;

        switch (comando) {

            case "esperar":
                pausarDictado();
                return;

            case "continuar":
                continuarDictado();
                return;

            case "repetir":

                if (
                    seccionActual === "generales" ||
                    seccionActual === "esperandoGeneral"
                ) {
                    hablar(campoActual?.pregunta);

                } else if (seccionActual === "sistemas") {
                    hablar("¿Qué sistema desea revisar?");

                } else if (seccionActual === "partes") {
                    hablar("¿Qué parte del sistema desea revisar?");

                } else if (seccionActual === "descripcion") {
                    hablar(
                        `Describa los hallazgos de ${parteActualLocal?.nombre}.`
                    );

                } else {
                    hablar(
                        "Diga siguiente, otro sistema o finalizar."
                    );
                }

                return;

            case "corregir":

                if (
                    seccionActual === "esperandoGeneral" ||
                    seccionActual === "generales"
                ) {
                    cambiarCorreccion(true);
                    cambiarSeccion("generales");
                    cambiarRespuestaTemporal("");

                    hablar(
                        `Diga la nueva respuesta para ${campoActual?.label}.`
                    );

                } else if (seccionActual === "comandos") {

                    cambiarCorreccion(true);
                    cambiarSeccion("descripcion");
                    cambiarRespuestaTemporal("");

                    hablar(
                        `Diga la nueva descripción de ${parteActualLocal?.nombre}.`
                    );
                }

                return;

            case "finalizar":
                finalizarRegistro();
                return;

            case "otroSistema":

                cambiarSistema(null);
                cambiarParte(null);
                cambiarSeccion("sistemas");

                setMensaje("¿Qué sistema desea revisar?");

                hablar(
                    "¿Qué sistema desea revisar? Diga su nombre o número."
                );

                return;

            case "siguiente":

                if (seccionActual === "esperandoGeneral") {
                    preguntarCampo(indiceActual + 1);

                } else if (seccionActual === "comandos") {

                    cambiarParte(null);
                    cambiarSeccion("partes");

                    setMensaje("¿Qué parte desea revisar?");

                    hablar("¿Qué parte desea revisar?");

                } else {
                    hablar(
                        "Primero debe proporcionar la información solicitada."
                    );
                }

                return;

            case "volver":

                if (seccionActual === "comandos") {
                    cambiarSeccion("descripcion");
                    cambiarCorreccion(true);

                    hablar(
                        `Puede corregir la descripción de ${parteActualLocal?.nombre}.`
                    );

                } else if (seccionActual === "partes") {

                    cambiarSeccion("sistemas");
                    cambiarSistema(null);

                    hablar("¿Qué sistema desea revisar?");
                }

                return;

            default:

                setMensaje(
                    "No reconocí el comando. Intente nuevamente."
                );

                hablar(
                    "No reconocí el comando. Diga siguiente, repetir, " +
                    "otro sistema o finalizar."
                );
        }
    };

    // =========================================
    // PROCESAR TEXTO DEL MICRÓFONO
    // =========================================

    const procesarTexto = (texto) => {
        // No procesar resultados después de finalizar
        if (!texto || finalizadoRef.current) return;

        const comando = obtenerComando(texto);

        // 1. ESPERAR se reconoce en cualquier etapa
        if (comando === "esperar") {
            pausarDictado();
            return;
        }

        // 2. CONTINUAR se procesa antes de cualquier respuesta
        if (comando === "continuar") {
            continuarDictado();
            return;
        }

        // 3. Mientras esté pausado, ignorar todo lo demás
        if (pausadoRef.current) {

            // Únicamente se permite finalizar
            if (comando === "finalizar") {
                finalizarRegistro();
            }

            return;
        }

        // 4. Procesar los demás comandos
        if (comando) {
            guardarComando(comando);
            return;
        }

        // 5. Procesar respuestas generales
        const seccionActual = seccionRef.current;

        if (seccionActual === "generales") {
            guardarCampo(texto);
            return;
        }

        if (seccionActual === "esperandoGeneral") {
            cambiarSeccion("generales");
            guardarCampo(texto);
            return;
        }

        // 6. Seleccionar sistema
        if (seccionActual === "sistemas") {
            seleccionarSistema(texto);
            return;
        }

        // 7. Seleccionar parte
        if (seccionActual === "partes") {
            seleccionarParte(texto);
            return;
        }

        // 8. Registrar descripción
        if (seccionActual === "descripcion") {
            guardarParte(texto);
            return;
        }

        // 9. Esperar comandos al finalizar una descripción
        if (seccionActual === "comandos") {
            setMensaje(
                "Diga siguiente, otro sistema, corregir o finalizar."
            );

            hablar(
                "No reconocí el comando. Diga siguiente, otro sistema, " +
                "corregir o finalizar."
            );
        }
    };

    // Mantener actualizada la función que recibe el micrófono
    procesarTextoRef.current = procesarTexto;

    // =========================================
    // INICIAR O DETENER MICRÓFONO
    // =========================================

    const escuchar = () => {
        if (finalizadoRef.current) return;

        if (escuchando) {
            detenerEscucha();
            cambiarPausa(false);

            setMensaje("Micrófono detenido.");

            return;
        }

        cambiarPausa(false);

        iniciarEscucha((texto) => {
            procesarTextoRef.current?.(texto);
        });
    };

    // =========================================
    // INTERFAZ
    // =========================================

    return (
        <section className={styles.assistant}>

            {/* AVATAR */}
            <div className={styles.avatar}>
                <i className="bi bi-robot"></i>
            </div>

            <h5>Asistente Aivory</h5>

            {/* MENSAJE */}
            <div className={styles.message}>
                {mensaje}
            </div>

            {/* ESTADO DEL MICRÓFONO */}
            {escuchando && (
                <div className={styles.progress}>
                    {pausado
                        ? "Micrófono activo · Dictado en pausa"
                        : "Micrófono activo · Escuchando"}
                </div>
            )}

            {/* PROGRESO DE CAMPOS */}
            {(seccion === "generales" ||
                seccion === "esperandoGeneral") && (
                <div className={styles.progress}>
                    Campo {indiceCampo + 1} de {camposValoracion.length}

                    <strong>{campo?.label}</strong>
                </div>
            )}

            {/* SISTEMAS */}
            {seccion === "sistemas" && (
                <div className={styles.systemList}>
                    {sistemasIniciales.map((sistema, index) => (
                        <span key={sistema.id}>
                            {index + 1}. {sistema.nombre}
                        </span>
                    ))}
                </div>
            )}

            {/* ÚLTIMA RESPUESTA */}
            {respuestaTemporal && (
                <div className={styles.transcription}>
                    <strong>Última respuesta:</strong>

                    <p>{respuestaTemporal}</p>
                </div>
            )}

            {/* ERROR */}
            {mensajeError && (
                <p className={styles.error}>
                    {mensajeError}
                </p>
            )}

            {/* MICRÓFONO */}
            <button
                type="button"
                onClick={escuchar}
                disabled={finalizadoRef.current}
                className={
                    escuchando
                        ? styles.stopButton
                        : styles.micButton
                }
            >
                <i
                    className={`bi ${
                        escuchando
                            ? "bi-stop-fill"
                            : "bi-mic-fill"
                    }`}
                ></i>

                {escuchando
                    ? "Detener micrófono"
                    : "Hablar"}
            </button>

            {/* VOLVER A SELECCIÓN */}
            <button
                type="button"
                className={styles.backButton}
                onClick={volverASeleccion}
            >
                <i className="bi bi-arrow-left"></i>
                Volver a selección
            </button>

            {/* AYUDA */}
            <p className={styles.hint}>
                Puedes decir: esperar, continuar, siguiente,
                repetir, corregir, volver, otro sistema o finalizar.
            </p>

        </section>
    );
};

export default VoiceAssistant;
