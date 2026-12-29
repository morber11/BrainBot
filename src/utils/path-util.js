const path = require('node:path');

module.exports = {
    getMediaFilePath(type, media) {
        return path.join(__dirname, '..', 'media', type, media);
    },
};