const express = require('express');
const router = express.Router();
const technicianController = require('../controllers/technicianController');
const { authenticate, authorize } = require('../middleware/auth');

// All routes require authentication
router.get('/', authenticate, technicianController.getAll);
router.get('/:id', authenticate, technicianController.getById);
router.post('/', authenticate, authorize('admin', 'project_manager'), technicianController.create);
router.put('/:id', authenticate, authorize('admin', 'project_manager'), technicianController.update);
router.delete('/:id', authenticate, authorize('admin'), technicianController.remove);

module.exports = router;
