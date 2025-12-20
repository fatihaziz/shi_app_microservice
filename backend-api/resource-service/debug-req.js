try {
    const app = require('./app');
    console.log('Successfully required app.js');
} catch (err) {
    console.error('Failed to require app.js:', err);
}
