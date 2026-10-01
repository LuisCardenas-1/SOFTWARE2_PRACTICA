const express = require('express');
const router = express.Router();
const UserController = require('../controllers/user.controller');

router.get('/:id', UserController.getProfile);
router.put('/:id/competencies', UserController.updateCompetencies);
router.get('/', UserController.getAllUsers);

module.exports = router;
