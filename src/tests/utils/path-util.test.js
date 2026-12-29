const fs = require('node:fs');
const pathUtil = require('../../utils/path-util.js');

describe('path-util', () => {
    it('points to files in the media folder', () => {
        const milkPath = pathUtil.getMediaFilePath('audio', 'milk03.mp3');

        expect(fs.existsSync(milkPath)).to.equal(true);
    });
});
