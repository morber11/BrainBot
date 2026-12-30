const fs = require('node:fs');
const path = require('node:path');
const sinon = require('sinon');
const proxyquire = require('proxyquire');
const CONSTANTS = require('../../utils/constants.js');

describe('Gadget Command', () => {
    let mockCommandInteraction;
    let stringUtilityStub;
    let userStatCommandServiceStub;
    let systemStatCommandServiceStub;
    let gadgetCommand;

    beforeEach(() => {
        stringUtilityStub = { selectRandomFromArray: sinon.stub().callsFake(items => items[0]) };
        userStatCommandServiceStub = { incrementUserStat: sinon.stub().resolves() };
        systemStatCommandServiceStub = { incrementSystemStat: sinon.stub().resolves() };

        gadgetCommand = proxyquire('../../commands/simple-text-commands/gadget.js', {
            '../../utils/string-util.js': stringUtilityStub,
            '../../services/user-stat-command-service.js': userStatCommandServiceStub,
            '../../services/system-stat-command-service.js': systemStatCommandServiceStub,
        });

        mockCommandInteraction = {
            deferReply: sinon.stub(),
            editReply: sinon.stub(),
            user: { id: 'user-1' },
        };
    });

    it('replies with the gadget and its image', async () => {
        stringUtilityStub.selectRandomFromArray.callsFake(() => 'grappling hook');

        await gadgetCommand.execute(mockCommandInteraction);

        const { content, files } = mockCommandInteraction.editReply.firstCall.args[0];
        expect(content).to.equal('Go Go Gadget grappling hook!');
        expect(path.basename(files[0])).to.equal('grappling-hook.jpg');
        expect(userStatCommandServiceStub.incrementUserStat).to.have.been.calledWith('user-1', CONSTANTS.STATS.GADGET);
        expect(systemStatCommandServiceStub.incrementSystemStat).to.have.been.calledWith(CONSTANTS.STATS.GADGET);
    });

    it('has an image for every gadget', async () => {
        await gadgetCommand.execute(mockCommandInteraction);
        const [gadgets] = stringUtilityStub.selectRandomFromArray.firstCall.args;

        for (const gadget of gadgets) {
            stringUtilityStub.selectRandomFromArray.callsFake(() => gadget);

            await gadgetCommand.execute(mockCommandInteraction);

            const [image] = mockCommandInteraction.editReply.lastCall.args[0].files;
            expect(fs.existsSync(image), gadget).to.equal(true);
        }
    });
});
