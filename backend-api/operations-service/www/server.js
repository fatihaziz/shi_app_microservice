#!/usr/bin/env node

/**
 * Module dependencies
 */
const app = require('../app');
const { sequelize } = require('../src/models');

/**
 * Get port from environment and store in Express
 */
const port = normalizePort(process.env.PORT || '3003');
app.set('port', port);

/**
 * Normalize a port into a number, string, or false
 */
function normalizePort(val) {
    const port = parseInt(val, 10);

    if (isNaN(port)) {
        // named pipe
        return val;
    }

    if (port >= 0) {
        // port number
        return port;
    }

    return false;
}

/**
 * Event listener for HTTP server "error" event
 */
function onError(error) {
    if (error.syscall !== 'listen') {
        throw error;
    }

    const bind = typeof port === 'string'
        ? 'Pipe ' + port
        : 'Port ' + port;

    // handle specific listen errors with friendly messages
    switch (error.code) {
        case 'EACCES':
            console.error(bind + ' requires elevated privileges');
            process.exit(1);
            break;
        case 'EADDRINUSE':
            console.error(bind + ' is already in use');
            process.exit(1);
            break;
        default:
            throw error;
    }
}

/**
 * Event listener for HTTP server "listening" event
 */
function onListening() {
    const addr = server.address();
    const bind = typeof addr === 'string'
        ? 'pipe ' + addr
        : 'port ' + addr.port;
    console.log('✓ Operations Service listening on ' + bind);
}

/**
 * Database connection and server initialization
 */
async function startServer() {
    try {
        // Test database connection
        await sequelize.authenticate();
        console.log('✓ Database connection established successfully');

        // Sync models (create tables if not exist)
        await sequelize.sync();
        console.log('✓ Database models synchronized');

        // Create HTTP server
        const http = require('http');
        global.server = http.createServer(app);

        // Listen on provided port, on all network interfaces
        server.listen(port);
        server.on('error', onError);
        server.on('listening', onListening);

    } catch (error) {
        console.error('✗ Unable to start server:', error);
        process.exit(1);
    }
}

// Start the server
startServer();
