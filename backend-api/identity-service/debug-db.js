const mariadb = require('mariadb');
require('dotenv').config();

async function checkDatabase() {
    console.log('Checking database connection...');
    console.log(`Host: ${process.env.DB_HOST}`);
    console.log(`User: ${process.env.DB_USER}`);
    console.log(`Target DB: ${process.env.DB_NAME}`);

    let conn;
    try {
        // 1. Try to connect to server (no DB)
        conn = await mariadb.createConnection({
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT) || 3306,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || ''
        });
        console.log('✓ Connected to MariaDB server');

        // 2. Check if database exists
        const rows = await conn.query(`SHOW DATABASES LIKE '${process.env.DB_NAME}'`);
        if (rows.length === 0) {
            console.log(`! Database '${process.env.DB_NAME}' DOES NOT EXIST`);

            // Try to create it
            await conn.query(`CREATE DATABASE ${process.env.DB_NAME}`);
            console.log(`✓ Database '${process.env.DB_NAME}' created successfully`);
        } else {
            console.log(`✓ Database '${process.env.DB_NAME}' exists`);
        }

        // 3. Close connection
        await conn.end();

        // 4. Try connecting with Sequelize (like the app does)
        const { Sequelize } = require('sequelize');
        const sequelize = new Sequelize(
            process.env.DB_NAME,
            process.env.DB_USER,
            process.env.DB_PASSWORD,
            {
                host: process.env.DB_HOST,
                dialect: 'mariadb',
                logging: false
            }
        );

        await sequelize.authenticate();
        console.log('✓ Sequelize connection successful');

    } catch (err) {
        console.error('✗ Error:', err.message);
    }
}

checkDatabase();
