const fs = require('node:fs');
const path = require('node:path');

const localesPath = path.join(__dirname, '..', 'locales');

const locales = fs
    .readdirSync(localesPath)
    .filter(file => file.endsWith('.json'))
    .map(file => require(path.join(localesPath, file)));

module.exports = {
    getTranslations(key) {
        const translations = [];

        for (const locale of locales) {
            const values = locale[key];
            if (!values) {
                continue;
            }

            for (const value of values) {
                translations.push(value);
            }
        }

        return translations;
    },
};
