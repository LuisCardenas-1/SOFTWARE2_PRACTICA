const User = require('../models/user.model');
const Project = require('../models/project.model');
const MatchingResult = require('../models/matchingResult.model');
const Competency = require('../models/competency.model');

class AdminService {
    async getDashboardStats() {
        const totalUsers = await User.count();
        const activeProjects = await Project.count({ status: 'ABIERTO' });
        const totalAssignments = await MatchingResult.count({ status: 'ACEPTADA' });
        const matchingEffectiveness = await this.calculateMatchingEffectiveness();

        const recentMatches = await MatchingResult.findRecent(10);
        const competencyStats = await Competency.getStatistics();

        return {
            totalUsers,
            activeProjects,
            totalAssignments,
            matchingEffectiveness,
            recentMatches,
            competencyStats
        };
    }

    async getCompetencyCatalog() {
        return await Competency.findAll();
    }

    async addCompetency(competencyData) {
        return await Competency.create(competencyData);
    }

    async calculateMatchingEffectiveness() {
        const totalMatches = await MatchingResult.count();
        const acceptedMatches = await MatchingResult.count({ status: 'ACEPTADA' });

        if (totalMatches === 0) return 0;
        return Math.round((acceptedMatches / totalMatches) * 100);
    }
}

module.exports = new AdminService();
