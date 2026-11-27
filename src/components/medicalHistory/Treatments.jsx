
import styles from "./treatments.module.css";

const Treatments = ({ pacienteSeleccionado }) => {
    return (
        <section className={styles.treatmentsSection}>
            <div className={styles.emptyTreatments}>
                <div className={styles.emptyIcon}>
                    <i className="bi bi-activity"></i>
                </div>

                <h6>Sin tratamientos registrados</h6>

                <p>
                    Este paciente todavía no tiene tratamientos
                    registrados en su historia clínica.
                </p>
            </div>
        </section>
    );
};

export default Treatments;
