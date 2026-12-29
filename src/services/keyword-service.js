const Keyword = require('../dal/models/keyword.js');

async function findAllByType(type, attributes) {
    return Keyword.findAll({ raw: true, where: { type }, attributes });
}

module.exports = { findAllByType };
