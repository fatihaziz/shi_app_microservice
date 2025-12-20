const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { authenticate, authorize } = require('../middleware/auth');

// CRUD routes
router.get('/', authenticate, projectController.getAll);
router.get('/:id', authenticate, projectController.getById);
router.post('/', authenticate, authorize('admin', 'project_manager'), projectController.create);
router.put('/:id', authenticate, authorize('admin', 'project_manager'), projectController.update);

// Status and approval
router.put('/:id/status', authenticate, authorize('admin', 'project_manager'), projectController.updateStatus);
router.put('/:id/approval', authenticate, authorize('admin'), projectController.updateApproval);

// Scheduling
router.put('/:id/schedule', authenticate, authorize('admin', 'project_manager'), projectController.updateSchedule);

// Deletion workflow
router.delete('/:id', authenticate, authorize('project_manager'), projectController.requestDelete);
router.post('/:id/approve-delete', authenticate, authorize('admin'), projectController.approveDelete);
router.post('/:id/reject-delete', authenticate, authorize('admin'), projectController.rejectDelete);

// Admin only: Force delete (bypass approval)
router.post('/:id/force-delete', authenticate, authorize('admin'), projectController.forceDelete);

module.exports = router;
