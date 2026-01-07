const { Project, Schedule, ProjectTechnician, sequelize } = require('../models');
const { Op } = require('sequelize');
const axios = require('axios');
require('dotenv').config();

/**
 * Generate project ID (format: PJ0001)
 */
const generateProjectId = async () => {
    const lastProject = await Project.findOne({
        where: {
            id: {
                [Op.like]: 'PJ%'
            }
        },
        order: [['id', 'DESC']],
        paranoid: false
    });

    if (!lastProject) {
        return 'PJ0001';
    }

    const lastNumber = parseInt(lastProject.id.replace('PJ', ''));
    const nextNumber = lastNumber + 1;
    return `PJ${nextNumber.toString().padStart(4, '0')}`;
};

/**
 * Get all projects with filtering
 */
const getAll = async (req, res) => {
    try {
        const { status, search, is_approved } = req.query;

        const whereClause = {
            deleted_at: null
            // deletion_status: 'NONE' - Removed to allow fetching PENDING_APPROVAL projects for Admin UI
        };

        if (status) {
            whereClause.status = status;
        }

        if (is_approved !== undefined) {
            whereClause.is_approved = is_approved === 'true' || is_approved === '1';
        }

        if (search) {
            whereClause[Op.or] = [
                { title: { [Op.like]: `%${search}%` } },
                { description: { [Op.like]: `%${search}%` } }
            ];
        }

        const projects = await Project.findAll({
            where: whereClause,
            include: [
                {
                    model: Schedule,
                    as: 'schedule',
                    attributes: ['id', 'start_at', 'end_at', 'note']
                },
                {
                    model: ProjectTechnician,
                    as: 'technicians',
                    attributes: ['id', 'technician_id']
                }
            ],
            order: [['created_at', 'DESC']]
        });

        return res.status(200).json({
            success: true,
            data: projects
        });
    } catch (error) {
        console.error('Get projects error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Get project by ID
 */
const getById = async (req, res) => {
    try {
        const { id } = req.params;

        const project = await Project.findOne({
            where: {
                id,
                deleted_at: null
            },
            include: [
                {
                    model: Schedule,
                    as: 'schedule'
                },
                {
                    model: ProjectTechnician,
                    as: 'technicians'
                }
            ]
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        return res.status(200).json({
            success: true,
            data: project
        });
    } catch (error) {
        console.error('Get project error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Create new project
 */
const create = async (req, res) => {
    try {
        const { customer_id, title, description, location } = req.body;

        if (!customer_id || !title || !location) {
            return res.status(400).json({
                success: false,
                message: 'Customer ID, title, and location are required'
            });
        }

        // Verify customer exists
        try {
            await axios.get(
                `${process.env.RESOURCE_SERVICE_URL}/api/customers/${customer_id}`,
                {
                    headers: {
                        Authorization: req.headers.authorization
                    }
                }
            );
        } catch (error) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found or inaccessible'
            });
        }

        const id = await generateProjectId();

        const project = await Project.create({
            id,
            customer_id,
            title,
            description,
            location
        });

        return res.status(201).json({
            success: true,
            message: 'Project created successfully',
            data: project
        });
    } catch (error) {
        console.error('Create project error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Update project basic info
 */
const update = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, location } = req.body;

        const project = await Project.findOne({
            where: {
                id,
                deleted_at: null,
                deletion_status: 'NONE'
            }
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        await project.update({
            title: title || project.title,
            description: description !== undefined ? description : project.description,
            location: location || project.location
        });

        return res.status(200).json({
            success: true,
            message: 'Project updated successfully',
            data: project
        });
    } catch (error) {
        console.error('Update project error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Update project status
 */
const updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ['DRAFT', 'PENDING_SCHEDULE', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        const project = await Project.findOne({
            where: {
                id,
                deleted_at: null,
                deletion_status: 'NONE'
            }
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        await project.update({ status });

        return res.status(200).json({
            success: true,
            message: 'Project status updated successfully',
            data: project
        });
    } catch (error) {
        console.error('Update status error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Update project approval status
 */
const updateApproval = async (req, res) => {
    try {
        const { id } = req.params;
        const { is_approved } = req.body;

        if (is_approved === undefined) {
            return res.status(400).json({
                success: false,
                message: 'is_approved is required'
            });
        }

        const project = await Project.findOne({
            where: {
                id,
                deleted_at: null
            }
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        await project.update({ is_approved: Boolean(is_approved) });

        return res.status(200).json({
            success: true,
            message: 'Project approval status updated successfully',
            data: project
        });
    } catch (error) {
        console.error('Update approval error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Update project schedule and assign technicians
 */
const updateSchedule = async (req, res) => {
    try {
        const { id } = req.params;
        const { start_at, end_at, note, technician_ids } = req.body;

        if (!start_at || !end_at) {
            return res.status(400).json({
                success: false,
                message: 'start_at and end_at are required'
            });
        }

        const project = await Project.findOne({
            where: {
                id,
                deleted_at: null,
                deletion_status: 'NONE'
            }
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        // Update or create schedule
        let schedule = await Schedule.findOne({ where: { project_id: id, deleted_at: null } });
        if (schedule) {
            await schedule.update({ start_at, end_at, note });
        } else {
            schedule = await Schedule.create({
                project_id: id,
                start_at,
                end_at,
                note
            });
        }

        // Update technicians if provided (wrapped in transaction for atomicity)
        if (technician_ids && Array.isArray(technician_ids)) {
            const transaction = await sequelize.transaction();
            try {
                // Remove existing technicians
                await ProjectTechnician.destroy({ where: { project_id: id }, transaction });

                // Verify all technicians exist first
                const validTechIds = [];
                for (const techId of technician_ids) {
                    try {
                        await axios.get(
                            `${process.env.RESOURCE_SERVICE_URL}/api/technicians/${techId}`,
                            {
                                headers: {
                                    Authorization: req.headers.authorization
                                }
                            }
                        );
                        validTechIds.push(techId);
                    } catch (error) {
                        console.warn(`Technician ${techId} not found, skipping`);
                    }
                }

                // Add verified technicians
                for (const techId of validTechIds) {
                    await ProjectTechnician.create({
                        project_id: id,
                        technician_id: techId
                    }, { transaction });
                }

                await transaction.commit();
            } catch (error) {
                await transaction.rollback();
                throw error;
            }
        }

        // Fetch updated project
        const updatedProject = await Project.findByPk(id, {
            include: [
                { model: Schedule, as: 'schedule' },
                { model: ProjectTechnician, as: 'technicians' }
            ]
        });

        return res.status(200).json({
            success: true,
            message: 'Schedule and technicians updated successfully',
            data: updatedProject
        });
    } catch (error) {
        console.error('Update schedule error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Request deletion (Manager)
 */
const requestDelete = async (req, res) => {
    try {
        const { id } = req.params;

        const project = await Project.findOne({
            where: {
                id,
                deleted_at: null
            }
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        await project.update({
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
 * Approve deletion (Admin)
 */
const approveDelete = async (req, res) => {
    try {
        const { id } = req.params;

        const project = await Project.findOne({
            where: {
                id,
                deletion_status: 'PENDING_APPROVAL',
                deleted_at: null
            }
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Pending deletion request not found'
            });
        }

        await project.update({
            deleted_at: new Date()
        });

        return res.status(200).json({
            success: true,
            message: 'Project deleted successfully'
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
 * Reject deletion (Admin)
 */
const rejectDelete = async (req, res) => {
    try {
        const { id } = req.params;

        const project = await Project.findOne({
            where: {
                id,
                deletion_status: 'PENDING_APPROVAL',
                deleted_at: null
            }
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Pending deletion request not found'
            });
        }

        await project.update({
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
 * Force delete project (Admin only) - direct soft delete
 */
const forceDelete = async (req, res) => {
    try {
        const { id } = req.params;

        const project = await Project.findOne({
            where: {
                id,
                deleted_at: null
            }
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        await project.update({
            deleted_at: new Date()
        });

        return res.status(200).json({
            success: true,
            message: 'Project deleted successfully'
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
    getById,
    create,
    update,
    updateStatus,
    updateApproval,
    updateSchedule,
    requestDelete,
    approveDelete,
    rejectDelete,
    forceDelete
};
