const ProjectService = require('../services/project.service');

class ProjectController {
    async createProject(req, res) {
        try {
            const project = await ProjectService.createProject(req.body);
            res.status(201).json(project);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async getProjects(req, res) {
        try {
            const projects = await ProjectService.getProjects(req.query);
            res.json(projects);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getProjectById(req, res) {
        try {
            const project = await ProjectService.getProjectById(req.params.id);
            res.json(project);
        } catch (error) {
            res.status(404).json({ error: error.message });
        }
    }
}

module.exports = new ProjectController();
