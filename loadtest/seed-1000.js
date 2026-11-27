#!/usr/bin/env node
const path = require('path');
const { createRequire } = require('module');

const ROOT = path.resolve(__dirname, '..');

function load(name) {
  try {
    return require(name);
  } catch {
    return createRequire(path.join(ROOT, 'backend', 'package.json'))(name);
  }
}

const dotenv = load('dotenv');
dotenv.config({ path: path.join(ROOT, '.env') });

const { Pool } = load('pg');
const bcrypt = load('bcryptjs');

const TOTAL_ESTUDIANTES = Number(process.env.SEED_N || 1000);
const TOTAL_PROYECTOS = Number(process.env.SEED_PROJECTS || 100);
const PASSWORD = process.env.SEED_DEMO_PASSWORD || 'Spams2026*';
const AREAS = [
  'Ciberseguridad',
  'Ciencia de Datos',
  'Ingeniería de Software',
  'Inteligencia Artificial',
  'Redes',
  'Robótica'
];
const NIVELES = [40, 65, 85, 100];
const PESOS = ['OBLIGATORIO', 'DESEABLE', 'OPCIONAL'];

function chunks(lista, tamano) {
  const salida = [];
  for (let i = 0; i < lista.length; i += tamano) salida.push(lista.slice(i, i + tamano));
  return salida;
}

function elegir(lista, cantidad) {
  const copia = [...lista];
  const salida = [];
  while (salida.length < cantidad && copia.length) {
    salida.push(copia.splice(Math.floor(Math.random() * copia.length), 1)[0]);
  }
  return salida;
}

function aleatorio(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

async function asegurarDocentes(client, hash) {
  const ids = [];
  for (let d = 1; d <= 5; d += 1) {
    const email = `carga.docente${d}@uptc.edu.co`;
    const { rows } = await client.query(
      `INSERT INTO usuario
         (nombre, email, contrasena_hash, rol, departamento, area_investigacion, estado, consentimiento_datos_at)
       VALUES ($1, $2, $3, 'DOCENTE', 'Ingeniería de Sistemas', $4, 'ACTIVO', now())
       ON CONFLICT (email) DO UPDATE SET nombre = EXCLUDED.nombre
       RETURNING id_usuario`,
      [`Docente Carga ${d}`, email, hash, AREAS[(d - 1) % AREAS.length]]
    );
    ids.push(rows[0].id_usuario);
  }
  return ids;
}

async function sembrarEstudiantes(client, hash) {
  const filas = [];
  for (let i = 1; i <= TOTAL_ESTUDIANTES; i += 1) {
    filas.push({
      nombre: `Estudiante Carga ${i}`,
      email: `carga.estudiante.${i}@uptc.edu.co`,
      codigo: `LC${String(i).padStart(5, '0')}`,
      programa: 'Ingeniería de Sistemas',
      semestre: 1 + (i % 10)
    });
  }
  for (const grupo of chunks(filas, 200)) {
    const valores = [];
    const parametros = [];
    grupo.forEach((fila, indice) => {
      const base = indice * 6;
      valores.push(
        `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, 'ESTUDIANTE', 'ACTIVO', now())`
      );
      parametros.push(
        fila.nombre,
        fila.email,
        fila.codigo,
        fila.programa,
        fila.semestre,
        hash
      );
    });
    await client.query(
      `INSERT INTO usuario
         (nombre, email, codigo_estudiantil, programa, semestre, contrasena_hash, rol, estado, consentimiento_datos_at)
       VALUES ${valores.join(', ')}
       ON CONFLICT (email) DO NOTHING`,
      parametros
    );
  }
  const { rows } = await client.query(
    "SELECT id_usuario, email FROM usuario WHERE email LIKE 'carga.estudiante.%@uptc.edu.co'"
  );
  return rows;
}

async function sembrarCompetencias(client, estudiantes, competencias) {
  const filas = [];
  for (const estudiante of estudiantes) {
    const cantidad = 3 + Math.floor(Math.random() * 3);
    for (const idCompetencia of elegir(competencias, cantidad)) {
      filas.push({
        idUsuario: estudiante.id_usuario,
        idCompetencia,
        nivel: aleatorio(NIVELES)
      });
    }
  }
  for (const grupo of chunks(filas, 500)) {
    const valores = [];
    const parametros = [];
    grupo.forEach((fila, indice) => {
      const base = indice * 3;
      valores.push(`($${base + 1}, $${base + 2}, $${base + 3})`);
      parametros.push(fila.idUsuario, fila.idCompetencia, fila.nivel);
    });
    await client.query(
      `INSERT INTO usuario_competencia (id_usuario, id_competencia, nivel_dominio)
       VALUES ${valores.join(', ')}
       ON CONFLICT (id_usuario, id_competencia) DO NOTHING`,
      parametros
    );
  }
}

async function sembrarProyectos(client, docentes, competencias) {
  const proyectos = [];
  for (let p = 1; p <= TOTAL_PROYECTOS; p += 1) {
    const { rows } = await client.query(
      `INSERT INTO proyecto
         (id_docente, titulo, descripcion, area, duracion_semanas, cupos, estado, fecha_publicacion)
       VALUES ($1, $2, $3, $4, $5, $6, 'ABIERTO', now())
       RETURNING id_proyecto`,
      [
        docentes[(p - 1) % docentes.length],
        `Proyecto de carga ${p}`,
        `Proyecto generado automáticamente para pruebas de carga (${p}).`,
        aleatorio(AREAS),
        8 + (p % 9),
        1 + (p % 4)
      ]
    );
    proyectos.push(rows[0].id_proyecto);
  }

  const requisitos = [];
  for (const idProyecto of proyectos) {
    const cantidad = 2 + Math.floor(Math.random() * 3);
    for (const idCompetencia of elegir(competencias, cantidad)) {
      requisitos.push({ idProyecto, idCompetencia, peso: aleatorio(PESOS) });
    }
  }
  for (const grupo of chunks(requisitos, 500)) {
    const valores = [];
    const parametros = [];
    grupo.forEach((fila, indice) => {
      const base = indice * 3;
      valores.push(`($${base + 1}, $${base + 2}, $${base + 3})`);
      parametros.push(fila.idProyecto, fila.idCompetencia, fila.peso);
    });
    await client.query(
      `INSERT INTO requisito_competencia (id_proyecto, id_competencia, peso)
       VALUES ${valores.join(', ')}
       ON CONFLICT (id_proyecto, id_competencia) DO NOTHING`,
      parametros
    );
  }
  return proyectos;
}

async function sembrarPostulaciones(client, estudiantes, proyectos) {
  const filas = [];
  for (const estudiante of estudiantes) {
    if (Math.random() > 0.25) continue;
    filas.push({ idUsuario: estudiante.id_usuario, idProyecto: aleatorio(proyectos) });
  }
  for (const grupo of chunks(filas, 500)) {
    const valores = [];
    const parametros = [];
    grupo.forEach((fila, indice) => {
      const base = indice * 2;
      valores.push(`($${base + 1}, $${base + 2})`);
      parametros.push(fila.idUsuario, fila.idProyecto);
    });
    await client.query(
      `INSERT INTO postulacion (id_usuario, id_proyecto)
       VALUES ${valores.join(', ')}
       ON CONFLICT (id_usuario, id_proyecto) DO NOTHING`,
      parametros
    );
  }
  return filas.length;
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('Falta DATABASE_URL en el entorno o en .env');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const inicio = Date.now();
  const client = await pool.connect();
  try {
    const competencias = (
      await client.query('SELECT id_competencia FROM competencia ORDER BY id_competencia')
    ).rows.map((fila) => fila.id_competencia);
    if (!competencias.length) {
      throw new Error('No hay competencias. Ejecuta primero: node db/run.js');
    }

    const hash = await bcrypt.hash(PASSWORD, 10);
    await client.query('BEGIN');
    const docentes = await asegurarDocentes(client, hash);
    const estudiantes = await sembrarEstudiantes(client, hash);
    await sembrarCompetencias(client, estudiantes, competencias);
    const proyectos = await sembrarProyectos(client, docentes, competencias);
    const postulaciones = await sembrarPostulaciones(client, estudiantes, proyectos);
    await client.query('COMMIT');

    console.log('✅ Datos de carga generados:');
    console.log(`   · estudiantes: ${estudiantes.length}`);
    console.log(`   · docentes: ${docentes.length}`);
    console.log(`   · proyectos: ${proyectos.length}`);
    console.log(`   · postulaciones: ${postulaciones}`);
    console.log(`   · contraseña: ${PASSWORD}`);
    console.log(`   · tiempo: ${((Date.now() - inicio) / 1000).toFixed(1)} s`);
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error('✗ Error generando datos de carga:', err.message);
  process.exit(1);
});
