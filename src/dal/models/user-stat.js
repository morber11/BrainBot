const Sequelize = require('sequelize');
const database = require('../database/database.js');

const UserStat = database.define('user_stat', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    userId: {
        type: Sequelize.STRING,
        allowNull: false,
    },
    stat: {
        type: Sequelize.STRING,
        allowNull: false,
    },
    count: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
}, {
    tableName: 'user_stat',
});

module.exports = UserStat;
