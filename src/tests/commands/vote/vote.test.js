const sinon = require('sinon');
const proxyquire = require('proxyquire');
const { MessageFlags, Collection } = require('discord.js');
const CONSTANTS = require('../../../utils/constants.js');

describe('Vote command', () => {
    const PNG_DATA = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');

    let pollCommandServiceStub;
    let pollMessageServiceStub;
    let pollEmojiServiceStub;
    let voteCommand;
    let mockInteraction;
    let mockSubmission;
    let mockMessage;
    let clock;
    let fetchStub;

    function submitForm(question, answers, { expiration = '', choice = 'multiple', settings = ['notify', 'show-votes'] } = {}) {
        const getTextInputValue = sinon.stub();
        getTextInputValue.withArgs('question').returns(question);
        getTextInputValue.withArgs('answers').returns(answers);
        getTextInputValue.withArgs('expiration').returns(expiration);

        const getRadioGroup = sinon.stub().withArgs('choice').returns(choice);
        const getCheckboxGroup = sinon.stub().withArgs('settings').returns(settings);

        mockSubmission.fields = { getTextInputValue, getRadioGroup, getCheckboxGroup };
    }

    function serverEmoji(id, { available = true, roleCount = 0 } = {}) {
        return {
            id,
            available,
            roles: { cache: { size: roleCount } },
            toString: () => `<:emoji${id}:${id}>`,
        };
    }

    function setServerEmojis(emojis) {
        const collection = new Collection(emojis.map(emoji => [emoji.id, emoji]));

        mockSubmission.guild = { id: 'guild-1', emojis: { fetch: sinon.stub().resolves(collection) } };
    }

    function attachImage({ contentType = 'image/png', size = 1000, data = PNG_DATA } = {}) {
        mockInteraction.options.getAttachment.withArgs('image').returns({
            url: 'https://cdn.discordapp.com/cat.png',
            contentType,
            size,
        });
        fetchStub.resolves(new Response(data));
    }

    function savedEmojis() {
        return pollCommandServiceStub.createPoll.firstCall.args[0].options.map(option => option.emoji);
    }

    beforeEach(() => {
        clock = sinon.useFakeTimers({ now: new Date('2026-10-15T12:00:00Z'), toFake: ['Date'] });
        fetchStub = sinon.stub(global, 'fetch');

        pollCommandServiceStub = {
            createPoll: sinon.stub().resolves({ id: 1 }),
        };

        pollMessageServiceStub = { schedulePollEnd: sinon.stub() };
        pollEmojiServiceStub = { getPollEmojiIds: sinon.stub().resolves(null) };

        voteCommand = proxyquire('../../../commands/vote/vote.js', {
            '../../services/poll/poll-command-service.js': pollCommandServiceStub,
            '../../services/poll/poll-message-service.js': pollMessageServiceStub,
            '../../services/poll/poll-emoji-service.js': pollEmojiServiceStub,
        });

        mockMessage = {
            id: 'msg-1',
            react: sinon.stub().resolves(),
        };

        mockSubmission = {
            reply: sinon.stub().resolves(),
            fetchReply: sinon.stub().resolves(mockMessage),
            editReply: sinon.stub().resolves(),
            followUp: sinon.stub().resolves(),
            user: { id: 'creator-1' },
            channelId: 'channel-1',
            guildId: 'guild-1',
        };

        mockInteraction = {
            id: 'interaction-1',
            options: { getAttachment: sinon.stub().returns(null) },
            reply: sinon.stub().resolves(),
            showModal: sinon.stub().resolves(),
            awaitModalSubmit: sinon.stub().resolves(mockSubmission),
        };
    });

    afterEach(() => {
        clock.restore();
        fetchStub.restore();
    });

    it('saves one answer per non-blank line with emojis in order', async () => {
        submitForm('What day?', 'Monday\n\n  Tuesday  \nThursday\n');

        await voteCommand.execute(mockInteraction);

        expect(pollCommandServiceStub.createPoll).to.have.been.calledOnceWith({
            guildId: 'guild-1',
            channelId: 'channel-1',
            messageId: 'msg-1',
            creatorId: 'creator-1',
            question: 'What day?',
            options: [
                { label: 'Monday', emoji: CONSTANTS.POLL.EMOJIS[0] },
                { label: 'Tuesday', emoji: CONSTANTS.POLL.EMOJIS[1] },
                { label: 'Thursday', emoji: CONSTANTS.POLL.EMOJIS[2] },
            ],
            endsAt: new Date('2026-10-16T12:00:00Z'),
            notify: true,
            singleChoice: false,
            showVotes: true,
            votes: null,
        });
    });

    it('saves a single choice poll when single choice is picked', async () => {
        submitForm('What day?', 'Monday\nTuesday', { choice: 'single' });

        await voteCommand.execute(mockInteraction);

        expect(pollCommandServiceStub.createPoll.firstCall.args[0]).to.include({ singleChoice: true });
    });

    it('saves the poll without notifications when the ping option is unticked', async () => {
        submitForm('What day?', 'Monday\nTuesday', { settings: ['show-votes'] });

        await voteCommand.execute(mockInteraction);

        expect(pollCommandServiceStub.createPoll.firstCall.args[0]).to.include({ notify: false });
    });

    it('saves a hidden vote poll without a chart when show votes is unticked', async () => {
        submitForm('What day?', 'Monday\nTuesday', { settings: ['notify'] });

        await voteCommand.execute(mockInteraction);

        const savedPoll = pollCommandServiceStub.createPoll.firstCall.args[0];
        expect(savedPoll).to.include({ showVotes: false });
        expect(savedPoll.votes).to.deep.equal([[], []]);
        expect(mockSubmission.reply.firstCall.args[0].content).not.to.include('░');
    });

    it('does not let mentions in the question or answers ping anyone when posting the poll', async () => {
        submitForm('@everyone what day?', '<@&123456789012345678>\nTuesday');

        await voteCommand.execute(mockInteraction);

        expect(mockSubmission.reply.firstCall.args[0].allowedMentions).to.deep.equal({ parse: [] });
    });

    it('seeds one reaction per answer in answer order', async () => {
        submitForm('What day?', 'Monday\nTuesday\nThursday');

        await voteCommand.execute(mockInteraction);

        expect(mockMessage.react.args.map(args => args[0])).to.deep.equal(CONSTANTS.POLL.EMOJIS.slice(0, 3));
    });

    it('gives each answer its own emoji in a 15 answer poll', async () => {
        submitForm('What day?', Array.from({ length: 15 }, (_, i) => `Day ${i}`).join('\n'));

        await voteCommand.execute(mockInteraction);

        expect(new Set(savedEmojis()).size).to.equal(15);
    });

    it('adds the attached image to the poll', async () => {
        submitForm('Which cat?', 'Left\nRight');
        attachImage();

        await voteCommand.execute(mockInteraction);

        expect(mockSubmission.editReply).to.have.been.calledOnceWith({
            files: [{ attachment: PNG_DATA, name: 'poll.png' }],
        });
    });

    it('does not post a file that only claims to be an image', async () => {
        submitForm('Which cat?', 'Left\nRight');
        attachImage({ data: 'MZ this is a program' });

        await voteCommand.execute(mockInteraction);

        expect(mockSubmission.editReply).not.to.have.been.called;
        expect(mockSubmission.followUp.firstCall.args[0]).to.have.property('flags', MessageFlags.Ephemeral);
    });

    it('still starts the poll when the image fails to upload', async () => {
        submitForm('Which cat?', 'Left\nRight');
        attachImage();
        mockSubmission.editReply.rejects(new Error('upload failed'));

        await voteCommand.execute(mockInteraction).catch(() => { });

        expect(pollCommandServiceStub.createPoll).to.have.been.calledOnce;
        expect(pollMessageServiceStub.schedulePollEnd).to.have.been.calledOnce;
        expect(mockMessage.react).to.have.been.calledTwice;
    });

    const invalidImages = {
        'is not an image': { contentType: 'application/pdf' },
        'is an svg': { contentType: 'image/svg+xml' },
        'is too big': { size: CONSTANTS.POLL.MAX_IMAGE_BYTES + 1 },
    };

    for (const [description, image] of Object.entries(invalidImages)) {
        it(`rejects an attachment that ${description} without downloading it`, async () => {
            attachImage(image);

            await voteCommand.execute(mockInteraction);

            expect(mockInteraction.reply.firstCall.args[0]).to.have.property('flags', MessageFlags.Ephemeral);
            expect(mockInteraction.showModal).not.to.have.been.called;
            expect(fetchStub).not.to.have.been.called;
        });
    }

    const invalidAnswers = {
        'only one answer': 'Monday',
        'more answers than emojis': Array.from({ length: CONSTANTS.POLL.EMOJIS.length + 1 }, (_, i) => `Day ${i}`).join('\n'),
        'an answer that is too long': `Monday\n${'x'.repeat(CONSTANTS.POLL.MAX_ANSWER_LENGTH + 1)}`,
        'answers that would not fit in the results if they all tied': Array(15).fill('x'.repeat(60)).join('\n'),
    };

    for (const [description, answers] of Object.entries(invalidAnswers)) {
        it(`asks the user to fix their answers when given ${description}`, async () => {
            submitForm('What day?', answers);

            await voteCommand.execute(mockInteraction);

            expect(pollCommandServiceStub.createPoll).not.to.have.been.called;
            expect(mockSubmission.reply).to.have.been.calledOnce;
            expect(mockSubmission.reply.firstCall.args[0]).to.have.property('flags', MessageFlags.Ephemeral);
        });
    }

    it('uses only server emojis the bot can react with', async () => {
        submitForm('What day?', 'Monday\nTuesday', { settings: ['server-emojis'] });
        setServerEmojis([
            serverEmoji('1'),
            serverEmoji('2', { available: false }),
            serverEmoji('3', { roleCount: 1 }),
            serverEmoji('4'),
        ]);

        await voteCommand.execute(mockInteraction);

        expect(savedEmojis()).to.have.members(['<:emoji1:1>', '<:emoji4:4>']);
        expect(mockMessage.react.args.map(args => args[0])).to.deep.equal(savedEmojis());
    });

    it('fills answers the server has no emojis for with numbers', async () => {
        submitForm('What day?', 'Monday\nTuesday\nThursday', { settings: ['server-emojis'] });
        setServerEmojis([serverEmoji('1'), serverEmoji('2')]);

        await voteCommand.execute(mockInteraction);

        const emojis = savedEmojis();
        expect(emojis.slice(0, 2)).to.have.members(['<:emoji1:1>', '<:emoji2:2>']);
        expect(emojis[2]).to.equal(CONSTANTS.POLL.EMOJIS[2]);
    });

    it('uses configured emojis in order, then other server emojis, then numbers', async () => {
        submitForm('What day?', 'Monday\nTuesday\nWednesday\nThursday', { settings: ['server-emojis'] });
        setServerEmojis([serverEmoji('1'), serverEmoji('2'), serverEmoji('4')]);
        pollEmojiServiceStub.getPollEmojiIds.withArgs('guild-1').resolves(['4', '1']);

        await voteCommand.execute(mockInteraction);

        expect(savedEmojis()).to.deep.equal(['<:emoji4:4>', '<:emoji1:1>', '<:emoji2:2>', CONSTANTS.POLL.EMOJIS[3]]);
        expect(mockMessage.react.args.map(args => args[0])).to.deep.equal(savedEmojis());
    });

    it('skips configured emojis that are no longer in the server', async () => {
        submitForm('What day?', 'Monday\nTuesday', { settings: ['server-emojis'] });
        setServerEmojis([serverEmoji('1')]);
        pollEmojiServiceStub.getPollEmojiIds.withArgs('guild-1').resolves(['9', '1']);

        await voteCommand.execute(mockInteraction);

        expect(savedEmojis()).to.deep.equal(['<:emoji1:1>', CONSTANTS.POLL.EMOJIS[1]]);
    });

    it('ends the vote after the expiration given', async () => {
        submitForm('What day?', 'Monday\nTuesday', { expiration: ' 2h ' });

        await voteCommand.execute(mockInteraction);

        expect(pollCommandServiceStub.createPoll.firstCall.args[0].endsAt).to.deep.equal(new Date('2026-10-15T14:00:00Z'));
    });

    it('asks the user to fix an expiration it cannot understand', async () => {
        submitForm('What day?', 'Monday\nTuesday', { expiration: 'next week' });

        await voteCommand.execute(mockInteraction);

        expect(pollCommandServiceStub.createPoll).not.to.have.been.called;
        expect(mockSubmission.reply.firstCall.args[0]).to.have.property('flags', MessageFlags.Ephemeral);
    });

    it('does nothing when the form is closed without submitting', async () => {
        mockInteraction.awaitModalSubmit.rejects(new Error('Collector received no interactions before ending with reason: time'));

        await voteCommand.execute(mockInteraction);

        expect(mockSubmission.reply).not.to.have.been.called;
        expect(pollCommandServiceStub.createPoll).not.to.have.been.called;
    });
});
