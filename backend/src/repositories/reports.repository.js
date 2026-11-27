import { query } from '../db/pool.js';

export async function metrics() {
  const [usuarios, usuariosSemana, proyectos, proyectosSemana, efectividad, asignaciones] =
    await Promise.all([
      query('SELECT count(*)::int AS total FROM usuario'),
      query(`SELECT count(*)::int AS total FROM usuario WHERE fecha_registro >= now() - interval '7 days'`),
      query(`SELECT count(*)::int AS total FROM proyecto WHERE estado = 'ABIERTO'`),
      query(
        `SELECT count(*)::int AS total FROM proyecto
         WHERE fecha_publicacion >= now() - interval '7 days'`
      ),
      query(
        `SELECT count(*) FILTER (WHERE estado = 'ACEPTADA')::int AS aceptadas,
                count(*)::int AS total FROM postulacion`
      ),
      query(
        `SELECT count(*)::int AS total FROM postulacion
         WHERE estado = 'ACEPTADA' AND date_trunc('year', fecha_actualizacion) = date_trunc('year', now())`
      )
    ]);

  const aceptadas = efectividad.rows[0].aceptadas;
  const totalPostulaciones = efectividad.rows[0].total;

  return {
    usuariosRegistrados: usuarios.rows[0].total,
    usuariosNuevosSemana: usuariosSemana.rows[0].total,
    proyectosActivos: proyectos.rows[0].total,
    proyectosNuevosSemana: proyectosSemana.rows[0].total,
    efectividadMatching:
      totalPostulaciones === 0 ? 0 : Math.round((aceptadas / totalPostulaciones) * 10000) / 100,
    asignacionesTotales: asignaciones.rows[0].total
  };
}

export async function matchingsByDay(days = 7) {
  const { rows } = await query(
    `SELECT to_char(d.day, 'YYYY-MM-DD') AS dia, COALESCE(count(rm.id_resultado), 0)::int AS total
     FROM generate_series(current_date - ($1::int - 1), current_date, interval '1 day') AS d(day)
     LEFT JOIN resultado_matching rm ON rm.fecha_calculo::date = d.day
     GROUP BY d.day ORDER BY d.day`,
    [days]
  );
  return rows;
}

export async function recentMatchings(limit = 20) {
  const { rows } = await query(
    `SELECT rm.puntaje, rm.fecha_calculo,
            u.nombre AS estudiante, p.titulo AS proyecto, d.nombre AS docente,
            (SELECT po.estado FROM postulacion po
              WHERE po.id_usuario = rm.id_usuario AND po.id_proyecto = rm.id_proyecto) AS estado
     FROM resultado_matching rm
     JOIN usuario u ON u.id_usuario = rm.id_usuario
     JOIN proyecto p ON p.id_proyecto = rm.id_proyecto
     JOIN usuario d ON d.id_usuario = p.id_docente
     ORDER BY rm.fecha_calculo DESC, rm.puntaje DESC
     LIMIT $1`,
    [limit]
  );
  return rows;
}
