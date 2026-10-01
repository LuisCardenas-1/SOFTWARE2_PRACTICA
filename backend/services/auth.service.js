const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/user.model');

const JWT_SECRET = process.env.JWT_SECRET || 'spams_secret_key_2026';

class AuthService {
    async login(email, password, role) {
        const user = await User.findByEmail(email);
        if (!user) {
            throw new Error('Credenciales inválidas');
        }

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            throw new Error('Credenciales inválidas');
        }

        if (user.role !== role) {
            throw new Error('Rol no coincide con el usuario');
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        return {
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        };
    }

    async register(userData) {
        const existingUser = await User.findByEmail(userData.email);
        if (existingUser) {
            throw new Error('El correo ya está registrado');
        }

        if (!userData.email.endsWith('@uptc.edu.co')) {
            throw new Error('Debe usar un correo institucional @uptc.edu.co');
        }

        const hashedPassword = await bcrypt.hash(userData.password, 10);
        const user = await User.create({
            ...userData,
            password: hashedPassword
        });

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };
    }
}

module.exports = new AuthService();
