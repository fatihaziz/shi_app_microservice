const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const { authenticate, authorize } = require('../middleware/auth');

// Public/shared routes (both admin and project_manager)
router.get('/', authenticate, customerController.getAll);
router.get('/:id', authenticate, customerController.getById);
router.post('/', authenticate, authorize('admin', 'project_manager'), customerController.create);
router.put('/:id', authenticate, authorize('admin', 'project_manager'), customerController.update);

// Project Manager: Request deletion
router.delete('/:id', authenticate, authorize('project_manager'), customerController.requestDelete);

// Admin only: Manage deletion requests
router.get('/pending/deletions', authenticate, authorize('admin'), customerController.getPendingDeletion);
router.post('/:id/approve-delete', authenticate, authorize('admin'), customerController.approveDelete);
router.post('/:id/reject-delete', authenticate, authorize('admin'), customerController.rejectDelete);

// Admin only: Force delete (bypass approval)
router.post('/:id/force-delete', authenticate, authorize('admin'), customerController.forceDelete);

module.exports = router;
