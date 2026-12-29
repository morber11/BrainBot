const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('custom-url-service', () => {
    let CustomUrlStub;
    let customUrlService;

    beforeEach(() => {
        CustomUrlStub = {
            findAll: sinon.stub(),
        };

        customUrlService = proxyquire('../../services/custom-url-service.js', {
            '../dal/models/custom-url.js': CustomUrlStub,
        });
    });

    it('returns rows for a given type', async () => {
        const rows = [{ url: 'u' }];
        CustomUrlStub.findAll.resolves(rows);

        const res = await customUrlService.findAllByType('meditate', ['url']);

        expect(CustomUrlStub.findAll).to.have.been.calledOnce;
        expect(res).to.equal(rows);
    });
});
