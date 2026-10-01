const AdminService = require('../services/admin.service');

class AdminController {
    async getDashboardStats(req, res) {
        try {
            const stats = await AdminService.getDashboardStats();
            res.json(stats);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getCompetencyCatalog(req, res) {
        try {
            const catalog = await AdminService.getCompetencyCatalog();
            res.json(catalog);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async addCompetency(req, res) {
        try {
            const competency = await AdminService.addCompetency(req.body);
            res.status(201).json(competency);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
}

module.exports = new AdminController();
