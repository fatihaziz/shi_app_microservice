const sequelize = require('../config/database');
const Project = require('./Project');
const Schedule = require('./Schedule');
const ProjectTechnician = require('./ProjectTechnician');

module.exports = {
    sequelize,
    Project,
    Schedule,
    ProjectTechnician
};
