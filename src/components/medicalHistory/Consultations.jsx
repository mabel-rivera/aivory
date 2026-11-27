
import styles from "./consultations.module.css";

const Consultations = ({ pacienteSeleccionado }) => {

    // Datos de ejemplo para diseñar las tarjetas
    const consultas = [
        {
            id: 1,
            fecha: "26-11-2026",
            motivo: "Control general",
            diagnostico: "Paciente en buen estado de salud.",
            veterinario: "Dra. Laura Martínez"
        },
        {
            id: 2,
            fecha: "15-10-2026",
            motivo: "Pérdida de apetito",
            diagnostico: "Se recomienda seguimiento y control alimenticio.",
            veterinario: "Dr. Carlos Gómez"
        }
    ];

    return (
        <section className={styles.consultationsSection}>

            {consultas.length > 0 ? (
                <div className={styles.consultationsList}>

                    {consultas.map((consulta) => (
                        <div className={styles.consultationCard} key={consulta.id}>

                            <div className={styles.consultationHeader}>
                                <div className={styles.consultationDate}>
                                    <i className="bi bi-calendar3"></i>
                                    <span>{consulta.fecha}</span>
                                </div>

                                <span className={styles.consultationBadge}>
                                    Consulta
                                </span>
                            </div>

                            <div className={styles.consultationBody}>
                                <h6>{consulta.motivo}</h6>

                                <p>{consulta.diagnostico}</p>

                                <div className={styles.consultationDoctor}>
                                    <i className="bi bi-person-badge"></i>
                                    <span>{consulta.veterinario}</span>
                                </div>
                            </div>

                            <div className={styles.consultationFooter}>
                                <button className={styles.viewButton}>
                                    <i className="bi bi-eye"></i>
                                    Ver detalles
                                </button>
                            </div>

                        </div>
                    ))}

                </div>
            ) : (
                <div className={styles.emptyConsultations}>
                    <i className="bi bi-clipboard2-plus"></i>

                    <h6>Sin consultas registradas</h6>

                    <p>
                        Este paciente todavía no tiene consultas en su historia clínica.
                    </p>
                </div>
            )}

        </section>
    );
};

export default Consultations;
