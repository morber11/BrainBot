const sinon = require('sinon');
const proxyquire = require('proxyquire');
const { ChannelType, Collection } = require('discord.js');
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

    function createGuild(id, channels) {
        const textChannels = channels.map(({ name, send }) => [name, { name, send, type: ChannelType.GuildText }]);

        return { id, channels: { cache: new Collection(textChannels) } };
    }

    it('should prefer the target channel over other matching channels', async () => {
        const cronJob = patriotAct(mockClient);
        const botChannelSend = sinon.stub();

        mockGuildsCacheValues.returns([
            createGuild('g1', [{ name: 'bot', send: botChannelSend }, { name: '2fort', send: mockSend }]),
        ]);

        const p = cronJob.fireOnTick();
        await clock.tickAsync(CONSTANTS.CRON.PATRIOT_ACT_DELAY_PERIOD);
        await p;

        sinon.assert.calledOnce(mockSend);
        sinon.assert.calledWithExactly(mockSend, 'o7');
        sinon.assert.notCalled(botChannelSend);
        sinon.assert.calledOnce(responseWindowUtilStub.start);
        sinon.assert.calledWithExactly(responseWindowUtilStub.start, CONSTANTS.RESPONSE_WINDOW.SALUTE, 'g1', 60000);
        sinon.assert.calledOnce(statsUtilStub.incrementSystemStat);
        sinon.assert.calledWithExactly(statsUtilStub.incrementSystemStat, CONSTANTS.STATS.PATRIOT_ACT);
        sinon.assert.notCalled(loggerStub.error);
    });

    it('should fall back to "bot/general" channel if specified channel is not found', async () => {
        const cronJob = patriotAct(mockClient);
        const otherChannelSend = sinon.stub();

        mockGuildsCacheValues.returns([
            createGuild('g1', [{ name: 'memes', send: otherChannelSend }, { name: 'bot', send: mockSend }]),
        ]);

        const p = cronJob.fireOnTick();
        await clock.tickAsync(CONSTANTS.CRON.PATRIOT_ACT_DELAY_PERIOD);
        await p;

        sinon.assert.notCalled(otherChannelSend);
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

        mockGuildsCacheValues.returns([
            createGuild('g1', [{ name: 'general', send: mockSend }]),
            createGuild('g2', [{ name: 'general', send: failingSend }]),
            createGuild('g3', [{ name: 'general', send: mockSend }]),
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
