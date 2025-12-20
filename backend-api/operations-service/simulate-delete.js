const { Project } = require('./src/models');

async function simulate() {
    try {
        // Find first project
        const project = await Project.findOne();
        if (project) {
            console.log(`Updating project ${project.id} to PENDING_APPROVAL...`);
            await project.update({ deletion_status: 'PENDING_APPROVAL' });
            console.log('Success!');
        } else {
            console.log('No projects found.');
        }
    } catch (err) {
        console.error(err);
    }
    process.exit();
}

simulate();
