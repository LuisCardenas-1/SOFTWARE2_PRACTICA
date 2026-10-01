const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/admin.controller');

router.get('/dashboard', AdminController.getDashboardStats);
router.get('/competencies', AdminController.getCompetencyCatalog);
router.post('/competencies', AdminController.addCompetency);

module.exports = router;
