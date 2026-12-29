module.exports = {
    get NODE_ENV() { return process.env.NODE_ENV; },
    get isDev() { return process.env.NODE_ENV === 'development'; },
    get isSet() { return Boolean(process.env.NODE_ENV); },
};
