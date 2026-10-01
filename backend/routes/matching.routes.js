const express = require('express');
const router = express.Router();
const MatchingController = require('../controllers/matching.controller');

router.get('/student/:studentId', MatchingController.getStudentMatches);
router.get('/project/:projectId', MatchingController.getProjectCandidates);
router.post('/calculate/:studentId/:projectId', MatchingController.calculateMatch);

module.exports = router;
