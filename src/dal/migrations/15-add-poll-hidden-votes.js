const database = require('../database/database.js');

async function Up() {
    const [columns] = await database.query("PRAGMA table_info('polls');");

    if (!columns.some(column => column.name === 'showVotes')) {
        await database.query('ALTER TABLE polls ADD COLUMN showVotes INTEGER NOT NULL DEFAULT 1;');
    }

    if (!columns.some(column => column.name === 'votes')) {
        await database.query('ALTER TABLE polls ADD COLUMN votes JSON;');
    }
}

module.exports = { Up };
