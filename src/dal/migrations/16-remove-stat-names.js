const database = require('../database/database.js');

async function Up() {
    const [statColumns] = await database.query("PRAGMA table_info('stats');");

    if (statColumns.some(column => column.name === 'friendly_name')) {
        await database.query('ALTER TABLE stats DROP COLUMN friendly_name;');
    }

    const [userStatColumns] = await database.query("PRAGMA table_info('user_stat');");

    if (userStatColumns.some(column => column.name === 'user_friendly_name')) {
        await database.query('ALTER TABLE user_stat DROP COLUMN user_friendly_name;');
    }
}

module.exports = { Up };
