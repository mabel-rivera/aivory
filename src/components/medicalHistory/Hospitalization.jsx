
import styles from "./hospitalization.module.css";

const Hospitalization = ({ pacienteSeleccionado }) => {
    return (
        <section className={styles.hospitalizationSection}>
            <div className={styles.emptyHospitalization}>
                <div className={styles.emptyIcon}>
                    <i className="bi bi-hospital"></i>
                </div>

                <h6>Sin hospitalizaciones registradas</h6>

                <p>
                    Este paciente todavía no cuenta con registros
                    de hospitalización en su historia clínica.
                </p>
            </div>
        </section>
    );
};

export default Hospitalization;
