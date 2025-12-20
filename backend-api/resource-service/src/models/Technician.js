const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Technician = sequelize.define('Technician', {
    id: {
        type: DataTypes.STRING(10),
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    specialty: {
        type: DataTypes.STRING(100),
        defaultValue: 'General',
        allowNull: true
    },
    shift: {
        type: DataTypes.ENUM('morning', 'afternoon'),
        defaultValue: 'morning',
        allowNull: false
    },
    availability: {
        type: DataTypes.ENUM('available', 'busy'),
        defaultValue: 'available',
        allowNull: true
    },
    // Kept to prevent Sequelize sync error (drop column failure), but unused in current logic
    deletion_status: {
        type: DataTypes.ENUM('NONE', 'PENDING_APPROVAL'),
        defaultValue: 'NONE',
        allowNull: false
    },
    deleted_at: {
        type: DataTypes.DATE,
        allowNull: true
    }
}, {
    tableName: 'technicians',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    paranoid: false
});

module.exports = Technician;
