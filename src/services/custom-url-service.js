const CustomUrl = require('../dal/models/custom-url.js');

async function findAllByType(type, attributes) {
    return CustomUrl.findAll({ raw: true, where: { type }, attributes });
}

module.exports = { findAllByType };
