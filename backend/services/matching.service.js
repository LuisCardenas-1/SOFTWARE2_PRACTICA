const User = require('../models/user.model');
const Project = require('../models/project.model');
const Competency = require('../models/competency.model');
const MatchingResult = require('../models/matchingResult.model');

const DOMAIN_SCORES = {
    'Básico': 40,
    'Intermedio': 65,
    'Avanzado': 85,
    'Experto': 100
};

const WEIGHT_MULTIPLIERS = {
    'Obligatorio': 1.0,
    'Deseable': 0.7,
    'Opcional': 0.4
};

class MatchingService {
    async calculateMatch(studentId, projectId) {
        const studentCompetencies = await Competency.findByUser(studentId);
        const projectRequirements = await Competency.findByProject(projectId);

        if (!studentCompetencies.length || !projectRequirements.length) {
            throw new Error('Perfil o proyecto incompleto para calcular matching');
        }

        let totalScore = 0;
        let maxScore = 0;

        for (const req of projectRequirements) {
            const weight = WEIGHT_MULTIPLIERS[req.importance] || 0.5;
            maxScore += 100 * weight;

            const studentComp = studentCompetencies.find(
                sc => sc.competencyId === req.competencyId
            );

            if (studentComp) {
                const domainScore = DOMAIN_SCORES[studentComp.domainLevel] || 0;
                totalScore += domainScore * weight;
            }
        }

        const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

        const result = await MatchingResult.create({
            studentId,
            projectId,
            percentage,
            calculatedAt: new Date()
        });

        return result;
    }

    async getStudentMatches(studentId) {
        const matches = await MatchingResult.findByStudent(studentId);
        const projects = await Project.findAll({ status: 'ABIERTO' });

        const matchesWithProjects = await Promise.all(
            matches.map(async (match) => {
                const project = projects.find(p => p.id === match.projectId);
                return {
                    ...match,
                    project
                };
            })
        );

        return matchesWithProjects.sort((a, b) => b.percentage - a.percentage);
    }

    async getProjectCandidates(projectId) {
        const matches = await MatchingResult.findByProject(projectId);
        const students = await User.findAll({ role: 'ESTUDIANTE' });

        const candidatesWithStudents = await Promise.all(
            matches.map(async (match) => {
                const student = students.find(s => s.id === match.studentId);
                return {
                    ...match,
                    student
                };
            })
        );

        return candidatesWithStudents.sort((a, b) => b.percentage - a.percentage);
    }
}

module.exports = new MatchingService();
