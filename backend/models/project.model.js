const { Pool } = require('pg');
const config = require('../config/database');

const pool = new Pool(config);

class Project {
    static async findById(id) {
        const result = await pool.query('SELECT * FROM proyecto WHERE id_proyecto = $1', [id]);
        return result.rows[0];
    }

    static async findAll(filters = {}) {
        let query = 'SELECT * FROM proyecto WHERE 1=1';
        const params = [];

        if (filters.status) {
            params.push(filters.status);
            query += ` AND estado = $${params.length}`;
        }

        if (filters.id_docente) {
            params.push(filters.id_docente);
            query += ` AND id_docente = $${params.length}`;
        }

        query += ' ORDER BY fecha_creacion DESC';

        const result = await pool.query(query, params);
        return result.rows;
    }

    static async create(projectData) {
        const { titulo, descripcion, id_docente, estado = 'ABIERTO' } = projectData;
        const result = await pool.query(
            'INSERT INTO proyecto (titulo, descripcion, id_docente, estado) VALUES ($1, $2, $3, $4) RETURNING *',
            [titulo, descripcion, id_docente, estado]
        );
        return result.rows[0];
    }

    static async count(filters = {}) {
        let query = 'SELECT COUNT(*) FROM proyecto WHERE 1=1';
        const params = [];

        if (filters.status) {
            params.push(filters.status);
            query += ` AND estado = $${params.length}`;
        }

        const result = await pool.query(query, params);
        return parseInt(result.rows[0].count);
    }
}

module.exports = Project;
