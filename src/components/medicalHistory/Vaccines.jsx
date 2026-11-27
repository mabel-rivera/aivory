
import styles from "./vaccines.module.css";

const Vaccines = ({ pacienteSeleccionado }) => {
    return (
        <section className={styles.vaccinesSection}>
            <div className={styles.emptyVaccines}>
                <div className={styles.emptyIcon}>
                    <i className="bi bi-eyedropper"></i>
                </div>

                <h6>Sin vacunas registradas</h6>

                <p>
                    Este paciente todavía no tiene vacunas registradas
                    en su historia clínica.
                </p>
            </div>
        </section>
    );
};

export default Vaccines;
