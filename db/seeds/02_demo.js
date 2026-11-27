const PESOS = { OBLIGATORIO: 1.0, DESEABLE: 0.7, OPCIONAL: 0.4 };
const TOPE_FALTA_OBLIGATORIA = 50;

const USUARIOS = [
  { nombre: 'Administrador SPAMS', email: 'admin@uptc.edu.co', rol: 'ADMINISTRADOR' },
  { nombre: 'Coordinación Académica', email: 'coordinador@uptc.edu.co', rol: 'COORDINADOR' },
  { nombre: 'Dr. Pérez', email: 'perez@uptc.edu.co', rol: 'DOCENTE', departamento: 'Ingeniería de Sistemas', area_investigacion: 'Ciberseguridad' },
  { nombre: 'Dra. Lima', email: 'lima@uptc.edu.co', rol: 'DOCENTE', departamento: 'Ingeniería de Sistemas', area_investigacion: 'Ciencia de Datos' },
  { nombre: 'Dr. Torres', email: 'torres@uptc.edu.co', rol: 'DOCENTE', departamento: 'Ingeniería de Sistemas', area_investigacion: 'Ingeniería de Software' },
  { nombre: 'Camilo Andres', email: 'camilo@uptc.edu.co', rol: 'ESTUDIANTE', codigo_estudiantil: '202010001', programa: 'Ingeniería de Sistemas', semestre: 7 },
  { nombre: 'Camilo Sánchez', email: 'camilo.sanchez@uptc.edu.co', rol: 'ESTUDIANTE', codigo_estudiantil: '202010002', programa: 'Ingeniería de Sistemas', semestre: 8 },
  { nombre: 'Luis Fernández', email: 'luis.fernandez@uptc.edu.co', rol: 'ESTUDIANTE', codigo_estudiantil: '202010003', programa: 'Ingeniería de Sistemas', semestre: 6 },
  { nombre: 'María López', email: 'maria.lopez@uptc.edu.co', rol: 'ESTUDIANTE', codigo_estudiantil: '202010004', programa: 'Ingeniería de Sistemas', semestre: 9 },
  { nombre: 'Ana Torres', email: 'ana.torres@uptc.edu.co', rol: 'ESTUDIANTE', codigo_estudiantil: '202010005', programa: 'Ingeniería de Sistemas', semestre: 5 },
  { nombre: 'Luis Cárdenas', email: 'luis.cardenas@uptc.edu.co', rol: 'ESTUDIANTE', codigo_estudiantil: '202010006', programa: 'Ingeniería de Sistemas', semestre: 10 }
];

const COMPETENCIAS = {
  'camilo@uptc.edu.co': [['Python', 85], ['Bases de datos SQL', 65], ['Machine Learning', 40], ['Docker', 65], ['React', 40], ['Git', 85]],
  'camilo.sanchez@uptc.edu.co': [['Java', 85], ['Python', 65], ['Ciberseguridad', 65], ['Redes', 85]],
  'luis.fernandez@uptc.edu.co': [['Python', 85], ['Procesamiento de lenguaje natural', 65], ['Git', 85]],
  'maria.lopez@uptc.edu.co': [['Python', 65], ['Machine Learning', 85], ['Estadística', 65], ['Bases de datos SQL', 85]],
  'ana.torres@uptc.edu.co': [['Java', 65], ['Python', 65], ['DevOps', 40], ['Git', 85]],
  'luis.cardenas@uptc.edu.co': [['JavaScript', 85], ['React', 85], ['Node.js', 65], ['Git', 85], ['Docker', 40]]
};

const INTERESES = {
  'camilo@uptc.edu.co': ['Ciencia de Datos', 'Inteligencia Artificial'],
  'camilo.sanchez@uptc.edu.co': ['Ciberseguridad', 'Redes'],
  'luis.fernandez@uptc.edu.co': ['Inteligencia Artificial', 'Ciencia de Datos'],
  'maria.lopez@uptc.edu.co': ['Ciencia de Datos', 'Inteligencia Artificial'],
  'ana.torres@uptc.edu.co': ['Ingeniería de Software'],
  'luis.cardenas@uptc.edu.co': ['Ingeniería de Software', 'Inteligencia Artificial']
};

const PROYECTOS = [
  {
    docente: 'perez@uptc.edu.co', titulo: 'Seguridad en redes UPTC', area: 'Ciberseguridad', duracion: 16, cupos: 3,
    descripcion: 'Análisis de vulnerabilidades y endurecimiento de la red del campus con herramientas libres.',
    requisitos: [['Java', 'OBLIGATORIO'], ['Python', 'DESEABLE'], ['Ciberseguridad', 'DESEABLE']]
  },
  {
    docente: 'lima@uptc.edu.co', titulo: 'Sistema de recomendación académica', area: 'Ciencia de Datos', duracion: 20, cupos: 2,
    descripcion: 'Modelo de recomendación de asignaturas y rutas de aprendizaje para estudiantes de ingeniería.',
    requisitos: [['Python', 'OBLIGATORIO'], ['Machine Learning', 'DESEABLE'], ['Bases de datos SQL', 'OBLIGATORIO']]
  },
  {
    docente: 'torres@uptc.edu.co', titulo: 'Automatización de pruebas de software', area: 'Ingeniería de Software', duracion: 12, cupos: 2,
    descripcion: 'Diseño de una suite de pruebas automatizadas para los sistemas académicos de la escuela.',
    requisitos: [['Java', 'OBLIGATORIO'], ['Python', 'DESEABLE'], ['DevOps', 'OPCIONAL']]
  },
  {
    docente: 'perez@uptc.edu.co', titulo: 'IA aplicada a redes', area: 'Inteligencia Artificial', duracion: 18, cupos: 2,
    descripcion: 'Detección de anomalías en tráfico de red mediante aprendizaje automático.',
    requisitos: [['Python', 'OBLIGATORIO'], ['Machine Learning', 'DESEABLE'], ['Redes', 'DESEABLE']]
  },
  {
    docente: 'lima@uptc.edu.co', titulo: 'Desarrollo web UPTC', area: 'Ingeniería de Software', duracion: 14, cupos: 4,
    descripcion: 'Plataforma web para la gestión de semilleros y proyectos de investigación.',
    requisitos: [['JavaScript', 'OBLIGATORIO'], ['React', 'DESEABLE'], ['Node.js', 'DESEABLE']]
  },
  {
    docente: 'torres@uptc.edu.co', titulo: 'IA Académica', area: 'Inteligencia Artificial', duracion: 16, cupos: 2,
    descripcion: 'Asistente conversacional para resolver dudas de los estudiantes de la escuela.',
    requisitos: [['Python', 'OBLIGATORIO'], ['Procesamiento de lenguaje natural', 'DESEABLE']]
  },
  {
    docente: 'perez@uptc.edu.co', titulo: 'ML Campus', area: 'Ciencia de Datos', duracion: 20, cupos: 2,
    descripcion: 'Predicción de deserción estudiantil usando variables académicas y socioeconómicas.',
    requisitos: [['Python', 'OBLIGATORIO'], ['Machine Learning', 'OBLIGATORIO'], ['Estadística', 'DESEABLE']]
  }
];

const POSTULACIONES = [
  ['camilo@uptc.edu.co', 'Sistema de recomendación académica', 'PENDIENTE'],
  ['camilo@uptc.edu.co', 'Desarrollo web UPTC', 'ACEPTADA'],
  ['camilo.sanchez@uptc.edu.co', 'Seguridad en redes UPTC', 'EN_REVISION'],
  ['maria.lopez@uptc.edu.co', 'IA aplicada a redes', 'PENDIENTE'],
  ['ana.torres@uptc.edu.co', 'Automatización de pruebas de software', 'RECHAZADA'],
  ['luis.fernandez@uptc.edu.co', 'IA Académica', 'PENDIENTE']
];

function calcularCompatibilidad(requisitos, perfil) {
  let obtenido = 0;
  let maximo = 0;
  let faltaObligatoria = false;
  for (const req of requisitos) {
    const peso = PESOS[req.peso];
    maximo += 100 * peso;
    const nivel = perfil.get(req.id_competencia);
    if (nivel === undefined) {
      if (req.peso === 'OBLIGATORIO') faltaObligatoria = true;
    } else {
      obtenido += nivel * peso;
    }
  }
  if (maximo === 0) return null;
  let puntaje = Math.round((obtenido / maximo) * 10000) / 100;
  if (faltaObligatoria) puntaje = Math.min(puntaje, TOPE_FALTA_OBLIGATORIA);
  return puntaje;
}

module.exports = async function seedDemo(pool, load) {
  const bcrypt = load('bcryptjs');
  const password = process.env.SEED_DEMO_PASSWORD || 'Spams2026*';
  const hash = await bcrypt.hash(password, 10);

  for (const u of USUARIOS) {
    await pool.query(
      `INSERT INTO usuario (nombre, email, codigo_estudiantil, contrasena_hash, rol, programa, semestre, departamento, area_investigacion, consentimiento_datos_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, now())
       ON CONFLICT (email) DO NOTHING`,
      [u.nombre, u.email, u.codigo_estudiantil || null, hash, u.rol, u.programa || null,
        u.semestre || null, u.departamento || null, u.area_investigacion || null]
    );
  }

  const { rows: usuariosRows } = await pool.query('SELECT id_usuario, email FROM usuario');
  const userId = new Map(usuariosRows.map((r) => [r.email, r.id_usuario]));
  const { rows: compRows } = await pool.query('SELECT id_competencia, nombre FROM competencia');
  const compId = new Map(compRows.map((r) => [r.nombre, r.id_competencia]));
  const { rows: interesRows } = await pool.query('SELECT id_interes, nombre FROM interes');
  const interesId = new Map(interesRows.map((r) => [r.nombre, r.id_interes]));

  for (const [email, comps] of Object.entries(COMPETENCIAS)) {
    const id = userId.get(email);
    if (!id) continue;
    for (const [nombre, nivel] of comps) {
      const cid = compId.get(nombre);
      if (!cid) continue;
      await pool.query(
        `INSERT INTO usuario_competencia (id_usuario, id_competencia, nivel_dominio)
         VALUES ($1,$2,$3)
         ON CONFLICT (id_usuario, id_competencia) DO UPDATE SET nivel_dominio = EXCLUDED.nivel_dominio`,
        [id, cid, nivel]
      );
    }
  }

  for (const [email, intereses] of Object.entries(INTERESES)) {
    const id = userId.get(email);
    if (!id) continue;
    for (const nombre of intereses) {
      const iid = interesId.get(nombre);
      if (!iid) continue;
      await pool.query(
        `INSERT INTO usuario_interes (id_usuario, id_interes) VALUES ($1,$2)
         ON CONFLICT DO NOTHING`,
        [id, iid]
      );
    }
  }

  const proyectoId = new Map();
  for (const p of PROYECTOS) {
    const docente = userId.get(p.docente);
    if (!docente) continue;
    const { rows } = await pool.query('SELECT id_proyecto FROM proyecto WHERE titulo = $1 AND id_docente = $2', [p.titulo, docente]);
    let id;
    if (rows.length) {
      id = rows[0].id_proyecto;
    } else {
      const ins = await pool.query(
        `INSERT INTO proyecto (id_docente, titulo, descripcion, area, duracion_semanas, cupos, estado, fecha_publicacion)
         VALUES ($1,$2,$3,$4,$5,$6,'ABIERTO', now()) RETURNING id_proyecto`,
        [docente, p.titulo, p.descripcion, p.area, p.duracion, p.cupos]
      );
      id = ins.rows[0].id_proyecto;
    }
    proyectoId.set(p.titulo, id);
    for (const [nombre, peso] of p.requisitos) {
      const cid = compId.get(nombre);
      if (!cid) continue;
      await pool.query(
        `INSERT INTO requisito_competencia (id_proyecto, id_competencia, peso)
         VALUES ($1,$2,$3)
         ON CONFLICT (id_proyecto, id_competencia) DO UPDATE SET peso = EXCLUDED.peso`,
        [id, cid, peso]
      );
    }
  }

  for (const [email, titulo, estado] of POSTULACIONES) {
    const uid = userId.get(email);
    const pid = proyectoId.get(titulo);
    if (!uid || !pid) continue;
    await pool.query(
      `INSERT INTO postulacion (id_usuario, id_proyecto, estado) VALUES ($1,$2,$3)
       ON CONFLICT (id_usuario, id_proyecto) DO NOTHING`,
      [uid, pid, estado]
    );
  }

  const { rows: reqRows } = await pool.query(
    `SELECT id_proyecto, id_competencia, peso FROM requisito_competencia`
  );
  const requisitosPorProyecto = new Map();
  for (const r of reqRows) {
    if (!requisitosPorProyecto.has(r.id_proyecto)) requisitosPorProyecto.set(r.id_proyecto, []);
    requisitosPorProyecto.get(r.id_proyecto).push(r);
  }
  const { rows: ucRows } = await pool.query('SELECT id_usuario, id_competencia, nivel_dominio FROM usuario_competencia');
  const perfilPorUsuario = new Map();
  for (const r of ucRows) {
    if (!perfilPorUsuario.has(r.id_usuario)) perfilPorUsuario.set(r.id_usuario, new Map());
    perfilPorUsuario.get(r.id_usuario).set(r.id_competencia, r.nivel_dominio);
  }

  for (const [titulo, pid] of proyectoId.entries()) {
    const requisitos = requisitosPorProyecto.get(pid) || [];
    for (const [email, uid] of userId.entries()) {
      if (!COMPETENCIAS[email]) continue;
      const perfil = perfilPorUsuario.get(uid) || new Map();
      if (!perfil.size) continue;
      const puntaje = calcularCompatibilidad(requisitos, perfil);
      if (puntaje === null) continue;
      await pool.query(
        `INSERT INTO resultado_matching (id_usuario, id_proyecto, puntaje)
         VALUES ($1,$2,$3)
         ON CONFLICT (id_usuario, id_proyecto) DO UPDATE SET puntaje = EXCLUDED.puntaje, fecha_calculo = now()`,
        [uid, pid, puntaje]
      );
    }
  }

  await pool.query(
    `INSERT INTO notificacion (id_usuario, tipo, mensaje)
     SELECT $1, 'BIENVENIDA', '¡Bienvenido a SPAMS! Completa tu perfil para recibir mejores recomendaciones.'
     WHERE NOT EXISTS (SELECT 1 FROM notificacion WHERE id_usuario = $1 AND tipo = 'BIENVENIDA')`,
    [userId.get('camilo@uptc.edu.co')]
  );

  console.log(`   usuarios demo: ${USUARIOS.length}, proyectos: ${PROYECTOS.length} (contraseña ${password})`);
};
