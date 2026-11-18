
import React, { useEffect, useState } from 'react';
import styles from "./home.module.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const Home = () => {

    const [estadisticas, setEstadisticas] = useState({
        pacientes: 0,
        consultas: 0,
        recetas: 0,
        tratamientos: 0
    });

    
    useEffect(() => {
        const obtenerEstadisticas = async () => {
            try {
                // Consultar pacientes registrados.
                const respuestaPacientes = await fetch(`${API_URL}/pets/`);

                if (!respuestaPacientes.ok) {
                    throw new Error("Error al obtener los pacientes.");
                }

                const pacientes = await respuestaPacientes.json();

                // Consultar las demás estadísticas.
                const respuestaEstadisticas = await fetch(`${API_URL}/estadisticas`);

                let otrasEstadisticas = {
                    consultas: 0,
                    recetas: 0,
                    tratamientos: 0
                };

                if (respuestaEstadisticas.ok) {
                    otrasEstadisticas = await respuestaEstadisticas.json();
                }

                setEstadisticas({
                    pacientes: pacientes.length,
                    consultas: otrasEstadisticas.consultas ?? 0,
                    recetas: otrasEstadisticas.recetas ?? 0,
                    tratamientos: otrasEstadisticas.tratamientos ?? 0
                });

            } catch (error) {
                console.error("Error al obtener estadísticas:", error);
            }
        };

        obtenerEstadisticas();
    }, []);


    return (
        <div className={styles.home}>

            {/* Imagen superior */}
            <div className={styles.logoContainer}>
                <img
                    src="/images/bienvenido.png"
                    alt="bienvenido Aivory"
                    className={styles.logo}
                />
            </div>

            {/* Pacientes registrados */}
            <div className={styles.statistics}>
                <div className="row g-4">

                    <div className="col-12 col-sm-6 col-xl-3">
                        <div className={`${styles.statCard} ${styles.verde}`}>
                            <div className={styles.iconContainer}>
                                <i className="bi bi-heart-pulse"></i>
                            </div>

                            <div className={styles.statInfo}>
                                <span className={styles.statTitle}>
                                    Pacientes registrados
                                </span>
                                <strong className={styles.statValue}>
                                    {estadisticas.pacientes}
                                </strong>
                                <span className={styles.statDescription}>
                                    Total en sistema
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Consultas del mes */}
                    <div className="col-12 col-sm-6 col-xl-3">
                        <div className={`${styles.statCard} ${styles.azul}`}>
                            <div className={styles.iconContainer}>
                                <i className="bi bi-activity"></i>
                            </div>

                            <div className={styles.statInfo}>
                                <span className={styles.statTitle}>
                                    Consultas del mes
                                </span>
                                <strong className={styles.statValue}>
                                    {estadisticas.consultas}
                                </strong>
                                <span className={styles.statDescription}>
                                    Mes en curso
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Recetas emitidas */}
                    <div className="col-12 col-sm-6 col-xl-3">
                        <div className={`${styles.statCard} ${styles.morado}`}>
                            <div className={styles.iconContainer}>
                                <i className="bi-file-earmark-medical"></i>
                            </div>

                            <div className={styles.statInfo}>
                                <span className={styles.statTitle}>
                                    Recetas emitidas
                                </span>
                                <strong className={styles.statValue}>
                                    {estadisticas.recetas}
                                </strong>
                                <span className={styles.statDescription}>
                                    Mes en curso
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Tratamientos activos */}
                    <div className="col-12 col-sm-6 col-xl-3">
                        <div className={`${styles.statCard} ${styles.naranja}`}>
                            <div className={styles.iconContainer}>
                                <i className="bi bi-capsule"></i>
                            </div>

                            <div className={styles.statInfo}>
                                <span className={styles.statTitle}>
                                    Tratamientos activos
                                </span>
                                <strong className={styles.statValue}>
                                    {estadisticas.tratamientos}
                                </strong>
                                <span className={styles.statDescription}>
                                    En seguimiento
                                </span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

        </div>
    );
};

export default Home;
