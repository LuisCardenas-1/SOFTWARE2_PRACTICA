const { Pool } = require('pg');
const config = require('../config/database');

const pool = new Pool(config);

class User {
    static async findById(id) {
        const result = await pool.query('SELECT * FROM usuario WHERE id_usuario = $1', [id]);
        return result.rows[0];
    }

    static async findByEmail(email) {
        const result = await pool.query('SELECT * FROM usuario WHERE email = $1', [email]);
        return result.rows[0];
    }

    static async create(userData) {
        const { nombre, email, contrasena, rol } = userData;
        const result = await pool.query(
            'INSERT INTO usuario (nombre, email, contrasena, rol) VALUES ($1, $2, $3, $4) RETURNING *',
            [nombre, email, contrasena, rol]
        );
        return result.rows[0];
    }

    static async findAll(filters = {}) {
        let query = 'SELECT * FROM usuario WHERE 1=1';
        const params = [];

        if (filters.role) {
            params.push(filters.role);
            query += ` AND rol = $${params.length}`;
        }

        const result = await pool.query(query, params);
        return result.rows;
    }

    static async count(filters = {}) {
        let query = 'SELECT COUNT(*) FROM usuario WHERE 1=1';
        const params = [];

        if (filters.role) {
            params.push(filters.role);
            query += ` AND rol = $${params.length}`;
        }

        const result = await pool.query(query, params);
        return parseInt(result.rows[0].count);
    }
}

module.exports = User;
