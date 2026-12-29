const Member = require('../dal/models/member.js');

async function findOrCreate(id, options = {}) {
    const query = Object.assign({ where: { id } }, options);

    return Member.findOrCreate(query);
}

async function findOne(id, options = {}) {
    const query = Object.assign({ where: { id } }, options);

    return Member.findOne(query);
}

async function findAll(options = {}) {
    return Member.findAll(options);
}

async function update(id, attrs) {
    return Member.update(attrs, { where: { id } });
}

module.exports = {
    findOrCreate,
    findOne,
    findAll,
    update,
};
