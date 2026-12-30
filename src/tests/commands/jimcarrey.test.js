const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('Jim Carrey Command', () => {
    let mockCommandInteraction;
    let CustomUrlStub;
    let jimCarreyCommand;

    beforeEach(() => {
        CustomUrlStub = { findAllByType: sinon.stub() };

        jimCarreyCommand = proxyquire('../../commands/simple-text-commands/jimcarrey.js', {
            '../../services/custom-url-service.js': CustomUrlStub,
        });

        mockCommandInteraction = {
            deferReply: sinon.stub(),
            editReply: sinon.stub(),
        };
    });

    it('should reply with a Jim Carrey image when URLs are available', async () => {
        const urls = [
            { value: '123', url: 'https://www.w3schools.com/js/jc.jpg' },
            { value: '456', url: 'https://www.w3schools.com/js/not-jc.jpg' },
        ];
        CustomUrlStub.findAllByType.withArgs('jimcarrey').resolves(urls);
        sinon.stub(Math, 'random').returns(0);

        await jimCarreyCommand.execute(mockCommandInteraction);

        expect(mockCommandInteraction.deferReply).to.have.been.called;
        expect(mockCommandInteraction.editReply).to.have.been.calledWith('Jim Carrey 123:\nhttps://www.w3schools.com/js/jc.jpg');
    });

    it('should handle when no URLs are available', async () => {
        CustomUrlStub.findAllByType.resolves([]);

        await jimCarreyCommand.execute(mockCommandInteraction);

        expect(mockCommandInteraction.deferReply).to.have.been.called;
        expect(mockCommandInteraction.editReply).to.have.been.calledWith('No URLs found.');
    });
});
