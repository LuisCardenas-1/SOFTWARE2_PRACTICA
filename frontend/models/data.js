const SPAMS_DATA = {
    users: [
        {
            id: 1,
            nombre: 'Camilo Andres',
            email: 'camilo@uptc.edu.co',
            rol: 'ESTUDIANTE',
            codigo: '202110456',
            programa: 'Ing. de Sistemas y Computación',
            semestre: '7mo'
        },
        {
            id: 2,
            nombre: 'Dr. Pérez',
            email: 'perez@uptc.edu.co',
            rol: 'DOCENTE',
            departamento: 'Ingeniería de Sistemas',
            area: 'Seguridad Informática'
        },
        {
            id: 3,
            nombre: 'Admin',
            email: 'admin@uptc.edu.co',
            rol: 'ADMINISTRADOR'
        }
    ],

    competencies: [
        { id: 1, nombre: 'Python', categoria: 'Lenguajes de Programación' },
        { id: 2, nombre: 'Java', categoria: 'Lenguajes de Programación' },
        { id: 3, nombre: 'JavaScript', categoria: 'Lenguajes de Programación' },
        { id: 4, nombre: 'React', categoria: 'Frameworks' },
        { id: 5, nombre: 'Angular', categoria: 'Frameworks' },
        { id: 6, nombre: 'Bases de datos SQL', categoria: 'Bases de Datos' },
        { id: 7, nombre: 'MongoDB', categoria: 'Bases de Datos' },
        { id: 8, nombre: 'Machine learning', categoria: 'Inteligencia Artificial' },
        { id: 9, nombre: 'Docker', categoria: 'DevOps' },
        { id: 10, nombre: 'Git', categoria: 'Herramientas' },
        { id: 11, nombre: 'Ciberseguridad', categoria: 'Seguridad' },
        { id: 12, nombre: 'DevOps', categoria: 'Metodologías' }
    ],

    projects: [
        {
            id: 1,
            titulo: 'IA aplicada a redes',
            descripcion: 'Implementación de inteligencia artificial para optimización de redes',
            estado: 'ABIERTO',
            match: 94,
            competencias: ['Python', 'Machine learning', 'Redes']
        },
        {
            id: 2,
            titulo: 'Seguridad informática',
            descripcion: 'Sistema de detección de intrusos para la infraestructura universitaria',
            estado: 'EN_REVISION',
            match: 88,
            competencias: ['Java', 'Python', 'Ciberseguridad']
        },
        {
            id: 3,
            titulo: 'Desarrollo web UPTC',
            descripcion: 'Plataforma web para gestión de proyectos académicos',
            estado: 'PENDIENTE',
            match: 79,
            competencias: ['JavaScript', 'React', 'Node.js']
        },
        {
            id: 4,
            titulo: 'Sistema de recomendación académica',
            descripcion: 'Algoritmo ML para sugerencia de materias optativas',
            estado: 'ABIERTO',
            match: 85,
            competencias: ['Python', 'Machine Learning', 'SQL']
        },
        {
            id: 5,
            titulo: 'Automatización de pruebas de software',
            descripcion: 'Framework CI/CD y testing automatizado',
            estado: 'ABIERTO',
            match: 72,
            competencias: ['Java', 'Python', 'DevOps']
        }
    ],

    studentCompetencies: [
        { nombre: 'Python', nivel: 85, nivelTexto: 'Avanzado' },
        { nombre: 'Bases de datos SQL', nivel: 65, nivelTexto: 'Intermedio' },
        { nombre: 'Machine learning', nivel: 40, nivelTexto: 'Básico' }
    ],

    interests: [
        'Inteligencia Artificial',
        'Redes',
        'Sistemas Operativos',
        'IoT'
    ],

    dashboardStats: {
        perfilCompleto: 87,
        competencias: 6,
        matchesActivos: 3
    },

    adminStats: {
        usuariosRegistrados: 312,
        proyectosActivos: 28,
        efectividadMatching: 94,
        asignacionesTotales: 156
    },

    recentMatches: [
        { estudiante: 'Camilo Sánchez', proyecto: 'Seg. en Redes UPTC', docente: 'Dr. Pérez', match: 94, estado: 'Aceptado' },
        { estudiante: 'Luis Fernández', proyecto: 'IA Académica', docente: 'Dra. Lima', match: 79, estado: 'Revisión' },
        { estudiante: 'María López', proyecto: 'ML Campus', docente: 'Dr. Torres', match: 88, estado: 'Aceptado' }
    ],

    activityFeed: [
        { usuario: 'Camilo Sánchez', accion: 'match 94%', tipo: 'success' },
        { usuario: 'Luis Cárdenas', accion: 'perfil actualizado', tipo: 'warning' },
        { usuario: 'Ana Torres', accion: 'asignada a proyecto', tipo: 'success' },
        { usuario: 'Dr. Pérez', accion: 'publicó proyecto', tipo: 'info' }
    ],

    weeklyMatchings: [
        { dia: 'L', valor: 40 },
        { dia: 'M', valor: 55 },
        { dia: 'M', valor: 70 },
        { dia: 'J', valor: 50 },
        { dia: 'V', valor: 80 },
        { dia: 'S', valor: 45 },
        { dia: 'D', valor: 35 }
    ]
};
