/**
 * Database Seeder for Resource Service
 * Creates sample customers and technicians for testing
 *
 * Usage: npm run seed
 */

require('dotenv').config();
const { sequelize, Customer, Technician } = require('./src/models');

const defaultCustomers = [
    {
        id: 'PL0001',
        name: 'PT Maju Jaya',
        address: 'Jl. Sudirman No. 123, Jakarta Pusat',
        phone: '021-5551234'
    },
    {
        id: 'PL0002',
        name: 'CV Berkah Abadi',
        address: 'Jl. Gatot Subroto No. 45, Jakarta Selatan',
        phone: '021-5555678'
    },
    {
        id: 'PL0003',
        name: 'PT Teknologi Nusantara',
        address: 'Jl. TB Simatupang No. 88, Jakarta Timur',
        phone: '021-5559012'
    }
];

const defaultTechnicians = [
    {
        id: 'TK0001',
        name: 'Budi Santoso',
        specialty: 'Electrical',
        shift: 'morning',
        availability: 'available'
    },
    {
        id: 'TK0002',
        name: 'Dewi Lestari',
        specialty: 'Networking',
        shift: 'morning',
        availability: 'available'
    },
    {
        id: 'TK0003',
        name: 'Agus Wijaya',
        specialty: 'HVAC',
        shift: 'afternoon',
        availability: 'available'
    },
    {
        id: 'TK0004',
        name: 'Siti Rahayu',
        specialty: 'Plumbing',
        shift: 'afternoon',
        availability: 'busy'
    }
];

async function seed() {
    try {
        // Connect to database
        await sequelize.authenticate();
        console.log('[*] Database connection established');

        // Sync models (create tables if not exist)
        await sequelize.sync();
        console.log('[*] Database synced');

        // Seed customers
        console.log('\n[*] Seeding customers...');
        for (const data of defaultCustomers) {
            const [customer, created] = await Customer.findOrCreate({
                where: { id: data.id },
                defaults: data
            });

            if (created) {
                console.log(`[+] Created customer: ${customer.id} - ${customer.name}`);
            } else {
                console.log(`[=] Customer exists: ${customer.id} - ${customer.name}`);
            }
        }

        // Seed technicians
        console.log('\n[*] Seeding technicians...');
        for (const data of defaultTechnicians) {
            const [technician, created] = await Technician.findOrCreate({
                where: { id: data.id },
                defaults: data
            });

            if (created) {
                console.log(`[+] Created technician: ${technician.id} - ${technician.name} (${technician.specialty})`);
            } else {
                console.log(`[=] Technician exists: ${technician.id} - ${technician.name}`);
            }
        }

        console.log('\n[OK] Seed completed successfully');
        console.log('\nSample data created:');
        console.log(`  Customers:   ${defaultCustomers.length}`);
        console.log(`  Technicians: ${defaultTechnicians.length}`);

    } catch (error) {
        console.error('[X] Seed failed:', error.message);
        process.exit(1);
    } finally {
        await sequelize.close();
    }
}

seed();
