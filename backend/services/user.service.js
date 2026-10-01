const User = require('../models/user.model');
const Competency = require('../models/competency.model');

class UserService {
    async getProfile(userId) {
        const user = await User.findById(userId);
        if (!user) {
            throw new Error('Usuario no encontrado');
        }

        const competencies = await Competency.findByUser(userId);
        const profileCompleteness = this.calculateProfileCompleteness(competencies);

        return {
            ...user,
            competencies,
            profileCompleteness
        };
    }

    async updateCompetencies(userId, competenciesData) {
        await Competency.deleteByUser(userId);
        const competencies = await Competency.createBulk(userId, competenciesData);

        return {
            message: 'Competencias actualizadas exitosamente',
            competencies
        };
    }

    async getAllUsers(filters = {}) {
        return await User.findAll(filters);
    }

    calculateProfileCompleteness(competencies) {
        if (!competencies || competencies.length === 0) return 0;
        const totalCompetencies = 20;
        return Math.min(100, Math.round((competencies.length / totalCompetencies) * 100));
    }
}

module.exports = new UserService();
