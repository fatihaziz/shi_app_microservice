const { Customer } = require('../models');
const { Op } = require('sequelize');

/**
 * Generate customer ID (format: PL0001)
 */
const generateCustomerId = async () => {
    const lastCustomer = await Customer.findOne({
        where: {
            id: {
                [Op.like]: 'PL%'
            }
        },
        order: [['id', 'DESC']],
        paranoid: false
    });

    if (!lastCustomer) {
        return 'PL0001';
    }

    const lastNumber = parseInt(lastCustomer.id.replace('PL', ''));
    const nextNumber = lastNumber + 1;
    return `PL${nextNumber.toString().padStart(4, '0')}`;
};

/**
 * Get all customers (exclude soft-deleted and pending approval)
 */
const getAll = async (req, res) => {
    try {
        const { search } = req.query;

        const whereClause = {
            deleted_at: null
            // deletion_status: 'NONE' - Removed to allow fetching PENDING_APPROVAL customers for Admin UI
        };

        if (search) {
            whereClause[Op.or] = [
                { name: { [Op.like]: `%${search}%` } },
                { phone: { [Op.like]: `%${search}%` } }
            ];
        }

        const customers = await Customer.findAll({
            where: whereClause,
            order: [['created_at', 'DESC']]
        });

        return res.status(200).json({
            success: true,
            data: customers
        });
    } catch (error) {
        console.error('Get customers error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Get customers pending deletion approval (Admin only)
 */
const getPendingDeletion = async (req, res) => {
    try {
        const customers = await Customer.findAll({
            where: {
                deletion_status: 'PENDING_APPROVAL',
                deleted_at: null
            },
            order: [['updated_at', 'DESC']]
        });

        return res.status(200).json({
            success: true,
            data: customers
        });
    } catch (error) {
        console.error('Get pending deletion error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Get customer by ID
 */
const getById = async (req, res) => {
    try {
        const { id } = req.params;

        const customer = await Customer.findOne({
            where: {
                id,
                deleted_at: null
            }
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        return res.status(200).json({
            success: true,
            data: customer
        });
    } catch (error) {
        console.error('Get customer error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Create new customer
 */
const create = async (req, res) => {
    try {
        const { name, address, phone } = req.body;

        if (!name || !address || !phone) {
            return res.status(400).json({
                success: false,
                message: 'Name, address, and phone are required'
            });
        }

        const id = await generateCustomerId();

        const customer = await Customer.create({
            id,
            name,
            address,
            phone
        });

        return res.status(201).json({
            success: true,
            message: 'Customer created successfully',
            data: customer
        });
    } catch (error) {
        console.error('Create customer error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Update customer
 */
const update = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, address, phone } = req.body;

        const customer = await Customer.findOne({
            where: {
                id,
                deleted_at: null,
                deletion_status: 'NONE'
            }
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        await customer.update({
            name: name || customer.name,
            address: address || customer.address,
            phone: phone || customer.phone
        });

        return res.status(200).json({
            success: true,
            message: 'Customer updated successfully',
            data: customer
        });
    } catch (error) {
        console.error('Update customer error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Request deletion (Manager) - sets status to PENDING_APPROVAL
 */
const requestDelete = async (req, res) => {
    try {
        const { id } = req.params;

        const customer = await Customer.findOne({
            where: {
                id,
                deleted_at: null
            }
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        if (customer.deletion_status === 'PENDING_APPROVAL') {
            return res.status(400).json({
                success: false,
                message: 'Deletion request already pending'
            });
        }

        await customer.update({
            deletion_status: 'PENDING_APPROVAL'
        });

        return res.status(200).json({
            success: true,
            message: 'Deletion request submitted for approval'
        });
    } catch (error) {
        console.error('Request delete error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Approve deletion (Admin only) - soft deletes the customer
 */
const approveDelete = async (req, res) => {
    try {
        const { id } = req.params;

        const customer = await Customer.findOne({
            where: {
                id,
                deletion_status: 'PENDING_APPROVAL',
                deleted_at: null
            }
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Pending deletion request not found'
            });
        }

        await customer.update({
            deleted_at: new Date()
        });

        return res.status(200).json({
            success: true,
            message: 'Customer deleted successfully'
        });
    } catch (error) {
        console.error('Approve delete error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Reject deletion request (Admin only) - resets status to NONE
 */
const rejectDelete = async (req, res) => {
    try {
        const { id } = req.params;

        const customer = await Customer.findOne({
            where: {
                id,
                deletion_status: 'PENDING_APPROVAL',
                deleted_at: null
            }
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Pending deletion request not found'
            });
        }

        await customer.update({
            deletion_status: 'NONE'
        });

        return res.status(200).json({
            success: true,
            message: 'Deletion request rejected'
        });
    } catch (error) {
        console.error('Reject delete error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Force delete customer (Admin only) - direct soft delete
 */
const forceDelete = async (req, res) => {
    try {
        const { id } = req.params;

        const customer = await Customer.findOne({
            where: {
                id,
                deleted_at: null
            }
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        await customer.update({
            deleted_at: new Date()
        });

        return res.status(200).json({
            success: true,
            message: 'Customer deleted successfully'
        });
    } catch (error) {
        console.error('Force delete error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = {
    getAll,
    getPendingDeletion,
    getById,
    create,
    update,
    requestDelete,
    approveDelete,
    rejectDelete,
    forceDelete
};
