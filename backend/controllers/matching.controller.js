const MatchingService = require('../services/matching.service');

class MatchingController {
    async calculateMatch(req, res) {
        try {
            const result = await MatchingService.calculateMatch(req.params.studentId, req.params.projectId);
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getStudentMatches(req, res) {
        try {
            const matches = await MatchingService.getStudentMatches(req.params.studentId);
            res.json(matches);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getProjectCandidates(req, res) {
        try {
            const candidates = await MatchingService.getProjectCandidates(req.params.projectId);
            res.json(candidates);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new MatchingController();
