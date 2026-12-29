// byte patterns from https://mimesniff.spec.whatwg.org/#matching-an-image-type-pattern
function getImageExtension(data) {
    const header = data.toString('hex', 0, 14);

    if (header.startsWith('89504e470d0a1a0a')) {
        return 'png';
    }

    if (header.startsWith('ffd8ff')) {
        return 'jpg';
    }

    if (header.startsWith('474946383761') || header.startsWith('474946383961')) {
        return 'gif';
    }

    if (header.startsWith('52494646') && header.endsWith('574542505650')) {
        return 'webp';
    }

    return null;
}

module.exports = { getImageExtension };
