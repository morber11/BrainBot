const UserStat = require('../dal/models/user-stat.js');
const logger = require('../utils/logger.js');

async function incrementUserStat(userId, statKey) {
    try {
        const [row] = await UserStat.findOrCreate({
            where: { userId, stat: statKey },
            defaults: { count: 0 },
        });

        await UserStat.increment('count', { where: { id: row.id } });

        return row;
    } catch (err) {
        logger.error(`Failed to increment user stat ${statKey} for user ${userId}:`, err);
        return null;
    }
}

module.exports = { incrementUserStat };
