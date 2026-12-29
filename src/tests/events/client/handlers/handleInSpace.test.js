const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('handleInSpace handler', () => {
    let handleInSpace;
    let mathStub;

    beforeEach(() => {
        mathStub = { getRandomInt: sinon.stub() };

        handleInSpace = proxyquire('../../../../events/client/handlers/handleInSpace.js', {
            '../../../utils/math-util.js': mathStub,
        });
    });

    it('replies with repeated phrase when content includes "in space"', async () => {
        mathStub.getRandomInt.returns(2);
        const message = { content: 'we are in space', reply: sinon.stub().resolves() };

        await handleInSpace(message);

        const phrase = 'in space no one can hear you in space';
        const expected = Array(7).fill(phrase).join(' ');
        expect(message.reply).to.have.been.calledWith(expected);
    });

    it('does nothing when content does not include "in space"', async () => {
        mathStub.getRandomInt.returns(2);
        const message = { content: 'not relevant', reply: sinon.stub().resolves() };

        await handleInSpace(message);

        expect(message.reply).to.not.have.been.called;
    });
});
