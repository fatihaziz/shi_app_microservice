const { Technician } = require('../models');
const { Op } = require('sequelize');

/**
 * Generate technician ID (format: TK0001)
 */
const generateTechnicianId = async () => {
    const lastTechnician = await Technician.findOne({
        where: {
            id: {
                [Op.like]: 'TK%'
            }
        },
        order: [['id', 'DESC']],
        paranoid: false
    });

    if (!lastTechnician) {
        return 'TK0001';
    }

    const lastNumber = parseInt(lastTechnician.id.replace('TK', ''));
    const nextNumber = lastNumber + 1;
    return `TK${nextNumber.toString().padStart(4, '0')}`;
};

/**
 * Get all technicians (exclude soft-deleted)
 */
const getAll = async (req, res) => {
    try {
        const { search, shift, availability } = req.query;

        const whereClause = {
            deleted_at: null
        };

        if (shift) {
            whereClause.shift = shift;
        }

        if (availability) {
            whereClause.availability = availability;
        }

        if (search) {
            whereClause[Op.or] = [
                { name: { [Op.like]: `%${search}%` } },
                { specialty: { [Op.like]: `%${search}%` } }
            ];
        }

        const technicians = await Technician.findAll({
            where: whereClause,
            order: [['name', 'ASC']]
        });

        return res.status(200).json({
            success: true,
            data: technicians
        });
    } catch (error) {
        console.error('Get technicians error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Get technician by ID
 */
const getById = async (req, res) => {
    try {
        const { id } = req.params;

        const technician = await Technician.findOne({
            where: {
                id,
                deleted_at: null
            }
        });

        if (!technician) {
            return res.status(404).json({
                success: false,
                message: 'Technician not found'
            });
        }

        return res.status(200).json({
            success: true,
            data: technician
        });
    } catch (error) {
        console.error('Get technician error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Create new technician
 */
const create = async (req, res) => {
    try {
        const { name, specialty, shift, availability } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Name is required'
            });
        }

        const id = await generateTechnicianId();

        const technician = await Technician.create({
            id,
            name,
            specialty: specialty || 'General',
            shift: shift || 'morning',
            availability: availability || 'available'
        });

        return res.status(201).json({
            success: true,
            message: 'Technician created successfully',
            data: technician
        });
    } catch (error) {
        console.error('Create technician error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Update technician
 */
const update = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, specialty, shift, availability } = req.body;

        const technician = await Technician.findOne({
            where: {
                id,
                deleted_at: null
            }
        });

        if (!technician) {
            return res.status(404).json({
                success: false,
                message: 'Technician not found'
            });
        }

        await technician.update({
            name: name || technician.name,
            specialty: specialty !== undefined ? specialty : technician.specialty,
            shift: shift || technician.shift,
            availability: availability || technician.availability
        });

        return res.status(200).json({
            success: true,
            message: 'Technician updated successfully',
            data: technician
        });
    } catch (error) {
        console.error('Update technician error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Soft delete technician
 */
const remove = async (req, res) => {
    try {
        const { id } = req.params;

        const technician = await Technician.findOne({
            where: {
                id,
                deleted_at: null
            }
        });

        if (!technician) {
            return res.status(404).json({
                success: false,
                message: 'Technician not found'
            });
        }

        await technician.update({
            deleted_at: new Date()
        });

        return res.status(200).json({
            success: true,
            message: 'Technician deleted successfully'
        });
    } catch (error) {
        console.error('Delete technician error:', error);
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
    remove
};
