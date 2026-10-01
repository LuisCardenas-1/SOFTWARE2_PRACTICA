const { Pool } = require('pg');
const config = require('../config/database');

const pool = new Pool(config);

class Competency {
    static async findById(id) {
        const result = await pool.query('SELECT * FROM competencia WHERE id_competencia = $1', [id]);
        return result.rows[0];
    }

    static async findAll() {
        const result = await pool.query('SELECT * FROM competencia ORDER BY nombre');
        return result.rows;
    }

    static async findByUser(userId) {
        const result = await pool.query(
            `SELECT uc.*, c.nombre, c.categoria 
             FROM usuario_competencia uc 
             JOIN competencia c ON uc.id_competencia = c.id_competencia 
             WHERE uc.id_usuario = $1`,
            [userId]
        );
        return result.rows;
    }

    static async findByProject(projectId) {
        const result = await pool.query(
            `SELECT rc.*, c.nombre, c.categoria 
             FROM requisito_competencia rc 
             JOIN competencia c ON rc.id_competencia = c.id_competencia 
             WHERE rc.id_proyecto = $1`,
            [projectId]
        );
        return result.rows;
    }

    static async create(competencyData) {
        const { nombre, descripcion, categoria } = competencyData;
        const result = await pool.query(
            'INSERT INTO competencia (nombre, descripcion, categoria) VALUES ($1, $2, $3) RETURNING *',
            [nombre, descripcion, categoria]
        );
        return result.rows[0];
    }

    static async createBulk(userId, competencies) {
        const results = [];
        for (const comp of competencies) {
            const result = await pool.query(
                'INSERT INTO usuario_competencia (id_usuario, id_competencia, nivel_dominio) VALUES ($1, $2, $3) RETURNING *',
                [userId, comp.competencyId, comp.domainLevel]
            );
            results.push(result.rows[0]);
        }
        return results;
    }

    static async deleteByUser(userId) {
        await pool.query('DELETE FROM usuario_competencia WHERE id_usuario = $1', [userId]);
    }

    static async createProjectRequirements(projectId, requirements) {
        const results = [];
        for (const req of requirements) {
            const result = await pool.query(
                'INSERT INTO requisito_competencia (id_proyecto, id_competencia, peso_importancia) VALUES ($1, $2, $3) RETURNING *',
                [projectId, req.competencyId, req.importance]
            );
            results.push(result.rows[0]);
        }
        return results;
    }

    static async getStatistics() {
        const result = await pool.query(`
            SELECT c.nombre, c.categoria, COUNT(uc.id) as total_estudiantes
            FROM competencia c
            LEFT JOIN usuario_competencia uc ON c.id_competencia = uc.id_competencia
            GROUP BY c.id_competencia, c.nombre, c.categoria
            ORDER BY total_estudiantes DESC
        `);
        return result.rows;
    }
}

module.exports = Competency;
