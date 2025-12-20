const sequelize = require('../config/database');
const Customer = require('./Customer');
const Technician = require('./Technician');

module.exports = {
    sequelize,
    Customer,
    Technician
};
