
import { useCallback, useRef, useState } from "react";

export default function useVoiceAssistant() {
    const reconocimientoRef = useRef(null);
    const callbackTextoRef = useRef(null);
    const escuchaActivaRef = useRef(false);
    const temporizadorRef = useRef(null);

    // Controla cuándo Sabina está hablando
    const vozHablandoRef = useRef(false);
    const idVozRef = useRef(0);

    const [escuchando, setEscuchando] = useState(false);
    const [textoReconocido, setTextoReconocido] = useState("");
    const [mensajeError, setMensajeError] = useState("");

    const limpiarTemporizador = () => {
        if (temporizadorRef.current) {
            clearTimeout(temporizadorRef.current);
            temporizadorRef.current = null;
        }
    };

    // Crear una nueva sesión de reconocimiento
    const crearReconocimiento = useCallback(() => {
        if (
            !escuchaActivaRef.current ||
            vozHablandoRef.current ||
            reconocimientoRef.current
        ) {
            return;
        }

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setMensajeError(
                "El reconocimiento de voz no está disponible en este navegador."
            );

            escuchaActivaRef.current = false;
            setEscuchando(false);
            return;
        }

        const reconocimiento = new SpeechRecognition();

        reconocimiento.lang = "es-CO";
        reconocimiento.continuous = true;
        reconocimiento.interimResults = false;
        reconocimiento.maxAlternatives = 1;

        reconocimiento.onstart = () => {
            setEscuchando(true);
            setMensajeError("");
        };

        reconocimiento.onresult = (event) => {
            for (
                let i = event.resultIndex;
                i < event.results.length;
                i++
            ) {
                const resultado = event.results[i];

                if (!resultado.isFinal) continue;

                const texto = resultado[0]?.transcript?.trim();

                if (!texto) continue;

                setTextoReconocido(texto);

                // Evitar procesar nuevos resultados si Sabina está hablando
                if (
                    !escuchaActivaRef.current ||
                    vozHablandoRef.current
                ) {
                    continue;
                }

                callbackTextoRef.current?.(texto);

                // Si el procesamiento detuvo el micrófono,
                // no continuar procesando resultados de esta sesión.
                if (!escuchaActivaRef.current) {
                    break;
                }
            }
        };

        reconocimiento.onerror = (event) => {
            if (
                event.error === "not-allowed" ||
                event.error === "service-not-allowed"
            ) {
                setMensajeError(
                    "Debes permitir el acceso al micrófono para utilizar el asistente."
                );

                escuchaActivaRef.current = false;
                setEscuchando(false);
                return;
            }

            if (event.error === "audio-capture") {
                setMensajeError(
                    "No se encontró un micrófono disponible."
                );
            }
        };

        reconocimiento.onend = () => {
            if (reconocimientoRef.current === reconocimiento) {
                reconocimientoRef.current = null;
            }

            // No reiniciar mientras Sabina esté hablando
            if (
                escuchaActivaRef.current &&
                !vozHablandoRef.current
            ) {
                limpiarTemporizador();

                temporizadorRef.current = setTimeout(() => {
                    crearReconocimiento();
                }, 400);
            } else if (!escuchaActivaRef.current) {
                setEscuchando(false);
            }
        };

        reconocimientoRef.current = reconocimiento;

        try {
            reconocimiento.start();
        } catch {
            reconocimientoRef.current = null;

            if (
                escuchaActivaRef.current &&
                !vozHablandoRef.current
            ) {
                limpiarTemporizador();

                temporizadorRef.current = setTimeout(() => {
                    crearReconocimiento();
                }, 700);
            }
        }
    }, []);

    // Iniciar reconocimiento
    const iniciarEscucha = useCallback((onTexto) => {
        callbackTextoRef.current = onTexto;

        if (escuchaActivaRef.current) return;

        limpiarTemporizador();

        setMensajeError("");
        setTextoReconocido("");

        escuchaActivaRef.current = true;

        crearReconocimiento();
    }, [crearReconocimiento]);

    // Detener completamente el reconocimiento
    const detenerEscucha = useCallback(() => {
        escuchaActivaRef.current = false;

        limpiarTemporizador();

        const reconocimiento = reconocimientoRef.current;
        reconocimientoRef.current = null;

        if (reconocimiento) {
            try {
                reconocimiento.stop();
            } catch {
                // La sesión puede haberse detenido previamente
            }
        }

        setEscuchando(false);
    }, []);

    // Buscar la voz Microsoft Sabina
    const obtenerVozFemenina = () => {
        const voces = window.speechSynthesis.getVoices();

        return (
            voces.find((voz) =>
                voz.name.includes("Microsoft Sabina")
            ) || null
        );
    };

    // Reproducir mensajes sin que el micrófono capte a Sabina
    const hablar = useCallback((mensaje) => {
        if (!("speechSynthesis" in window)) return;

        const idActual = ++idVozRef.current;

        window.speechSynthesis.cancel();

        vozHablandoRef.current = true;

        const reconocimiento = reconocimientoRef.current;

        if (reconocimiento) {
            reconocimientoRef.current = null;

            try {
                reconocimiento.stop();
            } catch {
                // La sesión puede haberse detenido previamente
            }
        }

        limpiarTemporizador();

        const voz = new SpeechSynthesisUtterance(mensaje);

        voz.lang = "es-CO";
        voz.rate = 1.0;
        voz.pitch = 1.0;
        voz.volume = 1;

        const vozSeleccionada = obtenerVozFemenina();

        if (vozSeleccionada) {
            voz.voice = vozSeleccionada;
        }

        const terminarMensaje = () => {
            // Ignorar eventos de mensajes anteriores cancelados
            if (idActual !== idVozRef.current) return;

            vozHablandoRef.current = false;

            // Reanudar solo si el usuario mantiene activa la escucha
            if (escuchaActivaRef.current) {
                limpiarTemporizador();

                temporizadorRef.current = setTimeout(() => {
                    crearReconocimiento();
                }, 350);
            }
        };

        voz.onend = terminarMensaje;
        voz.onerror = terminarMensaje;

        window.speechSynthesis.speak(voz);
    }, [crearReconocimiento]);

    // Detener la voz de Sabina
    const detenerVoz = useCallback(() => {
        idVozRef.current++;
        vozHablandoRef.current = false;

        window.speechSynthesis?.cancel();
    }, []);

    return {
        escuchando,
        textoReconocido,
        mensajeError,
        iniciarEscucha,
        detenerEscucha,
        hablar,
        detenerVoz
    };
}
