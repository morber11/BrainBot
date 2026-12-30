const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('Dysphoria Command', () => {
    let mockCommandInteraction;
    let CustomUrlServiceStub;
    let dysphoriaCommand;

    beforeEach(() => {
        CustomUrlServiceStub = { findAllByType: sinon.stub() };

        dysphoriaCommand = proxyquire('../../commands/simple-text-commands/dysphoria.js', {
            '../../services/custom-url-service.js': CustomUrlServiceStub,
        });

        mockCommandInteraction = {
            deferReply: sinon.stub(),
            editReply: sinon.stub(),
        };
    });

    it('should reply with a URL when URLs are available', async () => {
        const urls = [{ url: 'https://www.w3schools.com/js/' }, { url: 'https://google.com/' }];
        CustomUrlServiceStub.findAllByType.withArgs('dysphoria').resolves(urls);
        sinon.stub(Math, 'random').returns(0);

        await dysphoriaCommand.execute(mockCommandInteraction);

        expect(mockCommandInteraction.deferReply).to.have.been.called;
        expect(mockCommandInteraction.editReply).to.have.been.calledWith('https://www.w3schools.com/js/');
    });

    it('should handle when no URLs are available', async () => {
        CustomUrlServiceStub.findAllByType.resolves([]);

        await dysphoriaCommand.execute(mockCommandInteraction);

        expect(mockCommandInteraction.deferReply).to.have.been.called;
        expect(mockCommandInteraction.editReply).to.have.been.calledWith('No URLs found.');
    });
});
