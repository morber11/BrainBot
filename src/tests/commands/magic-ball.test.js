const sinon = require('sinon');
const magicBallCommand = require('../../commands/simple-text-commands/magic-ball.js');
const CONSTANTS = require('../../utils/constants.js');

describe('Magic Ball Command', () => {
    let mockCommandInteraction;

    beforeEach(() => {
        mockCommandInteraction = {
            options: {
                getString: sinon.stub(),
            },
            deferReply: sinon.stub(),
            editReply: sinon.stub(),
        };
    });

    it('should reply with one of its answers and the question', async () => {
        const question = 'Will this test work?';
        mockCommandInteraction.options.getString.withArgs('question').returns(question);
        sinon.stub(Math, 'random').returns(0);

        await magicBallCommand.execute(mockCommandInteraction);

        expect(mockCommandInteraction.deferReply).to.have.been.called;
        expect(mockCommandInteraction.editReply).to.have.been.calledWith(
            `You have pondered the Magic 9-Ball for guidance\nYour answer is: ${CONSTANTS.MAGIC_BALL.RESPONSES[0]}.\nYour question was: "Will this test work?"`
        );
    });
});
