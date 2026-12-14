
import React from "react";
import {
    NavLink,
    useNavigate,
    useLocation,
    Outlet
} from "react-router-dom";

import styles from "./sidebar.module.css";

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Datos del médico
    const nombres = sessionStorage.getItem("aivory_nombres") || "";
    const apellidos = sessionStorage.getItem("aivory_apellidos") || "";

    // Opciones del menú
    const menuItems = [
        { name: "Inicio", path: "/home", icon: "bi-house-door" },
        { name: "Pacientes", path: "/pets", icon: "bi-heart-pulse" },
        { name: "Historia clínica", path: "/medicalHistory", icon: "bi-clipboard2-pulse" },
        { name: "Consultas", path: "/new_consultation", icon: "bi-activity" },
        { name: "Recetas", path: "/prescriptions", icon: "bi-file-earmark-medical" },
        { name: "Hospitalización", path: "/hospitalization", icon: "bi-hospital" },
        { name: "Alertas", path: "/alerts", icon: "bi-bell" }
    ];

    // Detectar la página actual, incluyendo sus rutas internas.
    const currentPage = menuItems.find(
        (item) =>
            location.pathname === item.path ||
            location.pathname.startsWith(`${item.path}/`)
    ) || (
        location.pathname === "/owners"
            ? {
                name: "Propietarios",
                path: "/owners",
                icon: "bi-people"
            }
            : menuItems[0]
    );

    // Asignar tema según el módulo
    const obtenerTema = () => {
        switch (currentPage.path) {
            case "/home":
            case "/pets":
                return "greenTheme";

            case "/medicalHistory":
            case "/new_consultation":
                return "blueTheme";

            case "/prescriptions":
                return "purpleTheme";

            case "/hospitalization":
            case "/alerts":
                return "beigeTheme";

            default:
                return "greenTheme";
        }
    };

    const temaActual = obtenerTema();

    // Cerrar sesión
    const cerrarSesion = () => {
        sessionStorage.removeItem("aivory_token");
        sessionStorage.removeItem("aivory_token_type");
        sessionStorage.removeItem("aivory_nombres");
        sessionStorage.removeItem("aivory_apellidos");

        navigate("/");
    };

    return (
        <div className={`${styles.dashboardContainer} ${styles[temaActual]}`}>

            {/* MENÚ LATERAL */}
            <aside className={styles.sidebar}>

                <div className={styles.logoContainer}>
                    <img
                        src="/images/logo.png"
                        alt="Logo de Aivory"
                        className={styles.logoImage}
                    />
                </div>

                <div className={styles.menuContainer}>
                    <p className={styles.sectionTitle}>
                        MENÚ PRINCIPAL
                    </p>

                    <nav className={styles.navigation}>
                        {menuItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/home"}
                                className={({ isActive }) =>
                                    `${styles.menuItem} ${
                                        isActive ? styles.active : ""
                                    }`
                                }
                            >
                                <i className={`bi ${item.icon}`}></i>
                                <span>{item.name}</span>
                            </NavLink>
                        ))}
                    </nav>
                </div>

                <div className={styles.sidebarBottom}>
                    <div className={styles.textCard}>
                        <p>
                            Porque su bienestar también es nuestra prioridad
                        </p>
                    </div>

                    <button
                        type="button"
                        className={styles.logoutButton}
                        onClick={cerrarSesion}
                    >
                        <i className="bi bi-box-arrow-left"></i>
                        <span>Cerrar sesión</span>
                    </button>
                </div>

                <div className={styles.sidebarFooter}>
                    © 2026 Casa Veterinaria
                </div>

            </aside>

            {/* CONTENEDOR PRINCIPAL */}
            <div className={styles.mainContainer}>

                {/* BARRA SUPERIOR */}
                <header className={styles.topbar}>

                    <div className={styles.pageInfo}>
                        <div className={styles.pageIcon}>
                            <i className={`bi ${currentPage.icon}`}></i>
                        </div>

                        <div className={styles.pageText}>
                            <h2>{currentPage.name}</h2>
                            <span>Casa Veterinaria</span>
                        </div>
                    </div>

                    {/* PERFIL DEL MÉDICO */}
                    <div className={styles.profile}>
                        <div className={styles.profileInfo}>
                            <strong>
                                Dr. {nombres} {apellidos}
                            </strong>

                            <span>Médico veterinario</span>
                        </div>
                    </div>

                </header>

                {/* CONTENIDO DE CADA PANTALLA */}
                <main className={styles.pageContent}>
                    <Outlet />
                </main>

            </div>

        </div>
    );
};

export default Sidebar;
