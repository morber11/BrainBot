const proxyquire = require('proxyquire');
const Sequelize = require('sequelize');

describe('custom-url-service', () => {
    let CustomUrl;
    let customUrlService;

    beforeEach(async () => {
        const database = new Sequelize({ dialect: 'sqlite', storage: ':memory:', logging: false });
        CustomUrl = proxyquire('../../dal/models/custom-url.js', { '../database/database.js': database });

        customUrlService = proxyquire('../../services/custom-url-service.js', {
            '../dal/models/custom-url.js': CustomUrl,
        });

        await database.sync();
    });

    it('finds only the links of the given type', async () => {
        await CustomUrl.create({ type: 'jimcarrey', value: '1', url: 'https://example.com/jim' });
        await CustomUrl.create({ type: 'dysphoria', url: 'https://example.com/truth' });

        const links = await customUrlService.findAllByType('jimcarrey', ['value', 'url']);

        expect(links).to.have.length(1);
        expect(links[0]).to.include({ value: '1', url: 'https://example.com/jim' });
    });
});
