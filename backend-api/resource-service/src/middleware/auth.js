const axios = require('axios');
require('dotenv').config();

/**
 * Authentication middleware - validates token via Identity Service
 */
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Access token is required'
            });
        }

        // Validate token with Identity Service
        const response = await axios.post(
            `${process.env.IDENTITY_SERVICE_URL}/api/auth/validate`,
            {},
            {
                headers: {
                    Authorization: authHeader
                }
            }
        );

        if (response.data.success) {
            req.user = response.data.data.user;
            next();
        } else {
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.response?.data?.message || 'Authentication failed'
        });
    }
};

/**
 * Authorization middleware - checks user role
 */
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Forbidden: Insufficient permissions'
            });
        }

        next();
    };
};

module.exports = {
    authenticate,
    authorize
};
