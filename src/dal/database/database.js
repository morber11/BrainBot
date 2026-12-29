const Sequelize = require('sequelize');
const config = require('../../config.json');

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: config.database.path,
    logging: false,
    retry: {
        max: 10,
        match: ['SQLITE_BUSY: database is locked'],
    },
});

module.exports = sequelize;