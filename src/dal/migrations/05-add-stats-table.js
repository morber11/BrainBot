const database = require('../database/database.js');
const CONSTANTS = require('../../utils/constants.js');

async function Up() {
    const [rows] = await database.query('SELECT id FROM stats WHERE stat = ? LIMIT 1;', {
        replacements: [CONSTANTS.STATS.PATRIOT_ACT],
    });

    if (rows.length === 0) {
        await database.query(
            "INSERT INTO stats (stat, count, createdAt, updatedAt) VALUES (?, 0, datetime('now'), datetime('now'));",
            { replacements: [CONSTANTS.STATS.PATRIOT_ACT] },
        );
    }
}

module.exports = { Up };
