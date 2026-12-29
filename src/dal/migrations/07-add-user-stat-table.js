const database = require('../database/database.js');

async function Up() {
    await database.query(`
        CREATE TABLE IF NOT EXISTS user_stat (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            userId TEXT NOT NULL,
            stat TEXT NOT NULL,
            user_friendly_name TEXT DEFAULT '',
            count INTEGER NOT NULL DEFAULT 0,
            createdAt TEXT,
            updatedAt TEXT
        );
    `);

    await database.query('CREATE UNIQUE INDEX IF NOT EXISTS ux_user_stat_user_stat ON user_stat (userId, stat);');
}

module.exports = { Up };
