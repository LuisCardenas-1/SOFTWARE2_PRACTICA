const Project = require('../models/project.model');
const Competency = require('../models/competency.model');

class ProjectService {
    async createProject(projectData) {
        const project = await Project.create(projectData);

        if (projectData.competencies) {
            await Competency.createProjectRequirements(project.id, projectData.competencies);
        }

        return project;
    }

    async getProjects(filters = {}) {
        return await Project.findAll(filters);
    }

    async getProjectById(projectId) {
        const project = await Project.findById(projectId);
        if (!project) {
            throw new Error('Proyecto no encontrado');
        }

        const competencies = await Competency.findByProject(projectId);
        return { ...project, competencies };
    }
}

module.exports = new ProjectService();
