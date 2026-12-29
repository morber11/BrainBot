const database = require('../database/database.js');

async function Up() {
    const [columns] = await database.query("PRAGMA table_info('stats');");

    if (!columns.some(column => column.name === 'sort_order')) {
        await database.query('ALTER TABLE stats ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 1;');
    }
}

module.exports = { Up };
