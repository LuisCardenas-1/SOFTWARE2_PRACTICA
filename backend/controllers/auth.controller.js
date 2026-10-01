const AuthService = require('../services/auth.service');

class AuthController {
    async login(req, res) {
        try {
            const { email, password, role } = req.body;
            const result = await AuthService.login(email, password, role);
            res.json(result);
        } catch (error) {
            res.status(401).json({ error: error.message });
        }
    }

    async register(req, res) {
        try {
            const result = await AuthService.register(req.body);
            res.status(201).json(result);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async logout(req, res) {
        res.json({ message: 'Sesión cerrada exitosamente' });
    }
}

module.exports = new AuthController();
