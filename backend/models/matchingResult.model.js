const { Pool } = require('pg');
const config = require('../config/database');

const pool = new Pool(config);

class MatchingResult {
    static async findById(id) {
        const result = await pool.query('SELECT * FROM resultado_matching WHERE id_resultado = $1', [id]);
        return result.rows[0];
    }

    static async findByStudent(studentId) {
        const result = await pool.query(
            'SELECT * FROM resultado_matching WHERE id_usuario = $1 ORDER BY puntaje DESC',
            [studentId]
        );
        return result.rows;
    }

    static async findByProject(projectId) {
        const result = await pool.query(
            'SELECT * FROM resultado_matching WHERE id_proyecto = $1 ORDER BY puntaje DESC',
            [projectId]
        );
        return result.rows;
    }

    static async create(matchData) {
        const { studentId, projectId, percentage } = matchData;
        const result = await pool.query(
            'INSERT INTO resultado_matching (id_usuario, id_proyecto, puntaje) VALUES ($1, $2, $3) RETURNING *',
            [studentId, projectId, percentage]
        );
        return result.rows[0];
    }

    static async count(filters = {}) {
        let query = 'SELECT COUNT(*) FROM resultado_matching WHERE 1=1';
        const params = [];

        if (filters.status) {
            params.push(filters.status);
            query += ` AND estado = $${params.length}`;
        }

        const result = await pool.query(query, params);
        return parseInt(result.rows[0].count);
    }

    static async findRecent(limit = 10) {
        const result = await pool.query(
            `SELECT rm.*, u.nombre as nombre_estudiante, p.titulo as titulo_proyecto
             FROM resultado_matching rm
             JOIN usuario u ON rm.id_usuario = u.id_usuario
             JOIN proyecto p ON rm.id_proyecto = p.id_proyecto
             ORDER BY rm.fecha_calculo DESC
             LIMIT $1`,
            [limit]
        );
        return result.rows;
    }
}

module.exports = MatchingResult;
