const mongoose = require('mongoose');
const User = require('./models/User');

console.log('User model:', User);
console.log('User type:', typeof User);
try {
    const testUser = new User({ name: 'Test', email: 'test@test.com', password: 'password' });
    console.log('Successfully created test user instance');
} catch (err) {
    console.error('Error creating user instance:', err);
}
process.exit(0);
