
export const camposValoracion = [
    {
        id: "motivo_consulta",
        label: "Motivo de consulta",
        pregunta: "¿Cuál es el motivo de consulta?",
        placeholder: "Describe el motivo de consulta...",
        tipo: "texto",
        requerido: true
    },
    {
        id: "antecedentes_enfermedad_actual",
        label: "Antecedentes de enfermedad actual",
        pregunta: "¿Qué antecedentes presenta el paciente relacionados con su enfermedad actual?",
        placeholder: "Describe los antecedentes...",
        tipo: "texto",
        requerido: true
    },
    {
        id: "datos_medioambientales",
        label: "Datos medioambientales",
        pregunta: "¿Qué datos medioambientales debemos registrar?",
        placeholder: "Describe el entorno del paciente...",
        tipo: "texto",
        requerido: true
    },
    {
        id: "historia_medica",
        label: "Historia médica",
        pregunta: "¿Cuál es la historia médica del paciente?",
        placeholder: "Registra su historia médica...",
        tipo: "texto",
        requerido: true
    },
    {
        id: "temperatura",
        label: "Temperatura",
        pregunta: "¿Cuál es la temperatura del paciente?",
        placeholder: "Temperatura en grados Celsius",
        tipo: "numero",
        requerido: true
    },
    {
        id: "pulso",
        label: "Pulso",
        pregunta: "¿Cuál es el pulso del paciente?",
        placeholder: "Pulso",
        tipo: "numero",
        requerido: true
    },
    {
        id: "respiracion",
        label: "Respiración",
        pregunta: "¿Cuál es la frecuencia respiratoria?",
        placeholder: "Respiraciones por minuto",
        tipo: "numero",
        requerido: true
    },
    {
        id: "tiempo_llenado_capilar",
        label: "Tiempo de llenado capilar",
        pregunta: "¿Cuál es el tiempo de llenado capilar?",
        placeholder: "Tiempo de llenado capilar",
        tipo: "numero",
        requerido: true
    },
    {
        id: "mucosas",
        label: "Mucosas",
        pregunta: "Describe el estado de las mucosas.",
        placeholder: "Descripción de las mucosas...",
        tipo: "texto",
        requerido: true
    },
    {
        id: "muestras_laboratorio",
        label: "Muestras remitidas a laboratorio",
        pregunta: "¿Se remitieron muestras al laboratorio?",
        placeholder: "Describe las muestras...",
        tipo: "texto",
        requerido: true
    },
    {
        id: "diagnostico_diferencial",
        label: "Diagnóstico diferencial",
        pregunta: "¿Cuál es el diagnóstico diferencial?",
        placeholder: "Diagnóstico diferencial...",
        tipo: "texto",
        requerido: true
    },
    {
        id: "tratamiento_ideal",
        label: "Tratamiento ideal",
        pregunta: "¿Cuál es el tratamiento ideal?",
        placeholder: "Describe el tratamiento ideal...",
        tipo: "texto",
        requerido: true
    },
    {
        id: "tratamiento_instaurado",
        label: "Tratamiento instaurado",
        pregunta: "¿Qué tratamiento se instauró?",
        placeholder: "Describe el tratamiento instaurado...",
        tipo: "texto",
        requerido: true
    },
    {
        id: "pronostico",
        label: "Pronóstico",
        pregunta: "¿Cuál es el pronóstico del paciente?",
        placeholder: "Describe el pronóstico...",
        tipo: "texto",
        requerido: true
    }
];

// Catálogo provisional para probar la interfaz.
// Posteriormente se obtendrá desde FastAPI y PostgreSQL.
export const sistemasIniciales = [
    {
        id: 1,
        nombre: "Piel y anexos",
        partes: [
            {
                id: 1,
                nombre: "Lesiones primarias",
                alias: ["lesiones primarias"]
            },
            {
                id: 2,
                nombre: "Lesiones secundarias",
                alias: ["lesiones secundarias"]
            },
            {
                id: 3,
                nombre: "Descripción de las lesiones",
                alias: ["descripción de lesiones"]
            }
        ]
    },
    {
        id: 2,
        nombre: "Sistema linfático",
        partes: [
            {
                id: 4,
                nombre: "Ganglios poplíteos",
                alias: ["poplíteos"]
            },
            {
                id: 5,
                nombre: "Ganglios inguinales",
                alias: ["inguinales"]
            },
            {
                id: 6,
                nombre: "Ganglios mandibulares",
                alias: ["mandibulares"]
            },
            {
                id: 7,
                nombre: "Ganglios preescapulares",
                alias: ["preescapulares"]
            }
        ]
    }
];

// Comandos de voz.
// Las frases se comparan completas, no mediante coincidencias parciales.
export const comandosVoz = {
    siguiente: [
        "siguiente",
        "otra parte"
    ],
    otroSistema: [
        "otro sistema",
        "cambiar sistema"
    ],
    finalizar: [
        "finalizar",
        "terminar revisión",
        "terminar"
    ],
    repetir: [
        "repetir",
        "repite"
    ],
    corregir: [
        "corregir",
        "modificar",
        "editar"
    ],
    volver: [
        "volver",
        "regresar"
    ]
};

// Datos iniciales de la valoración
export const datosValoracionIniciales = Object.fromEntries(
    camposValoracion.map((campo) => [campo.id, ""])
);
