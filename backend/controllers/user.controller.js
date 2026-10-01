const UserService = require('../services/user.service');

class UserController {
    async getProfile(req, res) {
        try {
            const user = await UserService.getProfile(req.params.id);
            res.json(user);
        } catch (error) {
            res.status(404).json({ error: error.message });
        }
    }

    async updateCompetencies(req, res) {
        try {
            const result = await UserService.updateCompetencies(req.params.id, req.body);
            res.json(result);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async getAllUsers(req, res) {
        try {
            const users = await UserService.getAllUsers(req.query);
            res.json(users);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new UserController();
