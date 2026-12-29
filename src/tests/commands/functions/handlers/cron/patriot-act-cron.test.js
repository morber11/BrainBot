const sinon = require('sinon');
const proxyquire = require('proxyquire');
const CONSTANTS = require('../../../../../utils/constants');

describe('patriot act', () => {
    let patriotAct;
    let mockClient;
    let mockSend;
    let mockGuildsCacheValues;
    let loggerStub;
    let clock;
    let statsUtilStub;
    let responseWindowUtilStub;

    beforeEach(() => {
        mockSend = sinon.stub();
        mockGuildsCacheValues = sinon.stub();
        statsUtilStub = { incrementSystemStat: sinon.stub().resolves() };
        responseWindowUtilStub = { start: sinon.stub() };
        loggerStub = { error: sinon.stub(), info: sinon.stub() };

        patriotAct = proxyquire('../../../../../functions/handlers/cron/patriot-act-cron', {
            '../../../services/system-stat-command-service.js': statsUtilStub,
            '../../../utils/logger.js': loggerStub,
            '../../../utils/response-window-util.js': responseWindowUtilStub,
        });

        mockClient = {
            guilds: {
                cache: {
                    values: mockGuildsCacheValues,
                },
            },
        };

        clock = sinon.useFakeTimers();
    });

    afterEach(() => {
        clock.restore();
        sinon.restore();
    });

    it('should send message to target channel when found', async () => {
        const cronJob = patriotAct(mockClient);
        const mockChannel = { type: 0, name: '2fort', send: mockSend };

        const mockGuild = {
            id: 'g1',
            channels: { cache: { find: (pred) => [mockChannel].find(pred) } },
        };

        mockGuildsCacheValues.returns([mockGuild]);

        const p = cronJob.fireOnTick();
        await clock.tickAsync(CONSTANTS.CRON.PATRIOT_ACT_DELAY_PERIOD);
        await p;

        sinon.assert.calledOnce(mockSend);
        sinon.assert.calledWithExactly(mockSend, 'o7');
        sinon.assert.calledOnce(responseWindowUtilStub.start);
        sinon.assert.calledWithExactly(responseWindowUtilStub.start, CONSTANTS.RESPONSE_WINDOW.SALUTE, 'g1', 60000);
        sinon.assert.calledOnce(statsUtilStub.incrementSystemStat);
        sinon.assert.calledWithExactly(statsUtilStub.incrementSystemStat, CONSTANTS.STATS.PATRIOT_ACT);
        sinon.assert.notCalled(loggerStub.error);
    });

    it('should fall back to "bot/general" channel if specified channel is not found', async () => {
        const cronJob = patriotAct(mockClient);
        const mockBotChannel = { type: 0, name: 'bot', send: mockSend };
        let call = 0;
        const findFn = (pred) => {
            call += 1;
            if (call === 1) return null;
            return [mockBotChannel].find(pred);
        };

        const mockGuild = { id: 'g1', channels: { cache: { find: findFn } } };
        mockGuildsCacheValues.returns([mockGuild]);

        const p = cronJob.fireOnTick();
        await clock.tickAsync(CONSTANTS.CRON.PATRIOT_ACT_DELAY_PERIOD);
        await p;

        expect(call).to.equal(2);
        sinon.assert.calledOnce(mockSend);
        sinon.assert.calledWithExactly(mockSend, 'o7');
        sinon.assert.calledOnce(responseWindowUtilStub.start);
        sinon.assert.calledWithExactly(responseWindowUtilStub.start, CONSTANTS.RESPONSE_WINDOW.SALUTE, 'g1', 60000);
        sinon.assert.calledOnce(statsUtilStub.incrementSystemStat);
        sinon.assert.calledWithExactly(statsUtilStub.incrementSystemStat, CONSTANTS.STATS.PATRIOT_ACT);
    });

    it('still salutes the other guilds when one fails', async () => {
        const cronJob = patriotAct(mockClient);
        const failingSend = sinon.stub().rejects(new Error('Missing Permissions'));

        const createGuild = (id, send) => {
            const channel = { type: 0, name: 'general', send };
            return { id, channels: { cache: { find: (pred) => [channel].find(pred) } } };
        };

        mockGuildsCacheValues.returns([
            createGuild('g1', mockSend),
            createGuild('g2', failingSend),
            createGuild('g3', mockSend),
        ]);

        const p = cronJob.fireOnTick();
        await clock.tickAsync(CONSTANTS.CRON.PATRIOT_ACT_DELAY_PERIOD);
        await p;

        sinon.assert.calledTwice(mockSend);
        sinon.assert.calledTwice(statsUtilStub.incrementSystemStat);
        sinon.assert.calledOnce(loggerStub.error);
        sinon.assert.calledWithMatch(loggerStub.error, sinon.match.string, { guildId: 'g2', err: sinon.match.instanceOf(Error) });
    });
});
