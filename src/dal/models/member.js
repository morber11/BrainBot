const Sequelize = require('sequelize');
const database = require('../database/database.js');

const Member = database.define('member', {
    id: {
        type: Sequelize.STRING,
        primaryKey: true
    },
    name: {
        type: Sequelize.STRING,
        allowNull: true
    },
    despairCount: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1
    },
});

module.exports = Member;