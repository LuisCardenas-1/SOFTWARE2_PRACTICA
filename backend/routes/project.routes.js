const express = require('express');
const router = express.Router();
const ProjectController = require('../controllers/project.controller');

router.post('/', ProjectController.createProject);
router.get('/', ProjectController.getProjects);
router.get('/:id', ProjectController.getProjectById);

module.exports = router;
