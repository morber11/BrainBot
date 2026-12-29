const imageUtil = require('../../utils/image-util.js');

describe('image-util', () => {
    const images = {
        png: Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex'),
        jpg: Buffer.from('ffd8ffe000104a46494600010100', 'hex'),
        gif: Buffer.from('GIF89a and the rest'),
        webp: Buffer.from('RIFF1234WEBPVP8 '),
    };

    for (const [extension, data] of Object.entries(images)) {
        it(`recognises a ${extension}`, () => {
            expect(imageUtil.getImageExtension(data)).to.equal(extension);
        });
    }

    const otherFiles = {
        'a windows program': Buffer.from('MZ this is a program'),
        'an svg': Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
        'a wav, which starts like a webp': Buffer.from('RIFF1234WAVEfmt '),
        'an image signature that is not at the start': Buffer.from('<html>GIF89a</html>'),
        'an empty file': Buffer.alloc(0),
    };

    for (const [description, data] of Object.entries(otherFiles)) {
        it(`does not recognise ${description}`, () => {
            expect(imageUtil.getImageExtension(data)).to.equal(null);
        });
    }
});
