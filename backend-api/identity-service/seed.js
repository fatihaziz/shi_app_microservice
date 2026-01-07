/**
 * Database Seeder for Identity Service
 * Creates default admin and project_manager users
 *
 * Usage: npm run seed
 */

require('dotenv').config();
const { sequelize, User } = require('./src/models');

const defaultUsers = [
    {
        name: 'Administrator',
        email: 'admin@shi-app.com',
        password: 'admin123',
        role: 'admin'
    },
    {
        name: 'Project Manager',
        email: 'manager@shi-app.com',
        password: 'manager123',
        role: 'project_manager'
    }
];

async function seed() {
    try {
        // Connect to database
        await sequelize.authenticate();
        console.log('[*] Database connection established');

        // Sync models (create tables if not exist, no alter to avoid constraint conflicts)
        await sequelize.sync();
        console.log('[*] Database synced');

        // Seed users
        for (const userData of defaultUsers) {
            const [user, created] = await User.findOrCreate({
                where: { email: userData.email },
                defaults: userData
            });

            if (created) {
                console.log(`[+] Created user: ${user.email} (${user.role})`);
            } else {
                console.log(`[=] User exists: ${user.email} (${user.role})`);
            }
        }

        console.log('\n[OK] Seed completed successfully');
        console.log('\nDefault credentials:');
        console.log('  Admin:   admin@shi-app.com / admin123');
        console.log('  Manager: manager@shi-app.com / manager123');

    } catch (error) {
        console.error('[X] Seed failed:', error.message);
        process.exit(1);
    } finally {
        await sequelize.close();
    }
}

seed();
