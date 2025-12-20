const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Project = require('./Project');

const ProjectTechnician = sequelize.define('ProjectTechnician', {
    id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true
    },
    project_id: {
        type: DataTypes.STRING(10),
        allowNull: false,
        references: {
            model: 'projects',
            key: 'id'
        },
        onDelete: 'CASCADE'
    },
    technician_id: {
        type: DataTypes.STRING(10),
        allowNull: false,
        references: {
            model: 'technicians',
            key: 'id'
        },
        onDelete: 'CASCADE'
    }
}, {
    tableName: 'project_technicians',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    paranoid: false
});

// Associations
ProjectTechnician.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });
Project.hasMany(ProjectTechnician, { foreignKey: 'project_id', as: 'technicians' });

module.exports = ProjectTechnician;
