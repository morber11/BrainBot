const proxyquire = require('proxyquire');
const Sequelize = require('sequelize');

describe('reminder-command-service', () => {
    let reminderCommandService;
    let reminder;

    function createReminder() {
        return reminderCommandService.createReminder({
            channelId: 'channel-1',
            creatorId: 'user-1',
            userId: 'user-1',
            message: 'Take the bins out',
            alertAt: new Date(),
            remindAt: new Date(),
        });
    }

    beforeEach(async () => {
        const database = new Sequelize({ dialect: 'sqlite', storage: ':memory:', logging: false });
        const Reminder = proxyquire('../../dal/models/reminder.js', { '../database/database.js': database });

        reminderCommandService = proxyquire('../../services/reminder-command-service.js', {
            '../dal/models/reminder.js': Reminder,
        });

        await database.sync();
        reminder = await createReminder();
    });

    it('lets only one attempt send a reminder', async () => {
        const first = await reminderCommandService.beginReminderSending(reminder.id, new Date());
        const second = await reminderCommandService.beginReminderSending(reminder.id, new Date());

        expect(first).to.equal(true);
        expect(second).to.equal(false);
    });

    it('lets only one attempt send an alert', async () => {
        const first = await reminderCommandService.beginAdvanceSending(reminder.id, new Date());
        const second = await reminderCommandService.beginAdvanceSending(reminder.id, new Date());

        expect(first).to.equal(true);
        expect(second).to.equal(false);
    });

    it('lets a reminder be sent again after a failed attempt', async () => {
        const startedAt = new Date();
        await reminderCommandService.beginReminderSending(reminder.id, startedAt);
        await reminderCommandService.releaseReminderSending(reminder.id, startedAt);

        const retry = await reminderCommandService.beginReminderSending(reminder.id, new Date());

        expect(retry).to.equal(true);
    });

    it('lets an alert be sent again after a failed attempt', async () => {
        const startedAt = new Date();
        await reminderCommandService.beginAdvanceSending(reminder.id, startedAt);
        await reminderCommandService.releaseAdvanceSending(reminder.id, startedAt);

        const retry = await reminderCommandService.beginAdvanceSending(reminder.id, new Date());

        expect(retry).to.equal(true);
    });

    it('still sends the reminder after its alert was sent', async () => {
        await reminderCommandService.markAlertsSent([reminder.id]);

        const canSendAlert = await reminderCommandService.beginAdvanceSending(reminder.id, new Date());
        const canSendReminder = await reminderCommandService.beginReminderSending(reminder.id, new Date());

        expect(canSendAlert).to.equal(false);
        expect(canSendReminder).to.equal(true);
    });

    it('does not send a completed reminder again', async () => {
        await reminderCommandService.markComplete([reminder.id]);

        const canSendReminder = await reminderCommandService.beginReminderSending(reminder.id, new Date());

        expect(canSendReminder).to.equal(false);
    });

    it('does not affect other reminders', async () => {
        const otherReminder = await createReminder();

        await reminderCommandService.beginAdvanceSending(reminder.id, new Date());
        await reminderCommandService.markAlertsSent([reminder.id]);
        await reminderCommandService.beginReminderSending(reminder.id, new Date());
        await reminderCommandService.markComplete([reminder.id]);

        const canSendAlert = await reminderCommandService.beginAdvanceSending(otherReminder.id, new Date());
        const canSendReminder = await reminderCommandService.beginReminderSending(otherReminder.id, new Date());

        expect(canSendAlert).to.equal(true);
        expect(canSendReminder).to.equal(true);
    });
});
