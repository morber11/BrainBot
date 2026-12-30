const reminderHelper = require('../../services/reminder-helper.js');

describe('reminder-helper', () => {
    it('parses duration with hours', () => {
        const now = new Date('2026-05-19T00:00:00Z');
        const result = reminderHelper.addDuration('3h', now);
        expect(result.getTime()).to.equal(now.getTime() + 3 * 60 * 60 * 1000);
    });

    it('parses duration with minutes and words', () => {
        const now = new Date('2026-05-19T00:00:00Z');
        const result = reminderHelper.addDuration('15 minutes', now);
        expect(result.getTime()).to.equal(now.getTime() + 15 * 60 * 1000);
    });

    it('returns null for invalid duration', () => {
        const now = new Date();
        expect(reminderHelper.addDuration('zero', now)).to.be.null;
        expect(reminderHelper.addDuration('', now)).to.be.null;
    });

    it('returns null for a duration past the maximum date', () => {
        const now = new Date('2026-05-19T00:00:00Z');
        expect(reminderHelper.addDuration('99999999999d', now)).to.be.null;
    });

    it('accepts an ISO timestamp', () => {
        const { remindAt } = reminderHelper.createReminderSchedule({
            timeInput: '2026-05-20T10:00:00Z',
            now: new Date('2026-05-19T00:00:00Z'),
            alertOffsetMinutes: 15,
        });

        expect(remindAt.toISOString()).to.equal('2026-05-20T10:00:00.000Z');
    });

    const defaultTimes = [
        { description: 'three hours later in the morning', now: new Date(2026, 4, 19, 8, 0), expected: new Date(2026, 4, 19, 11, 0) },
        { description: 'no later than noon in the morning', now: new Date(2026, 4, 19, 10, 30), expected: new Date(2026, 4, 19, 12, 0) },
        { description: 'three hours later in the afternoon', now: new Date(2026, 4, 19, 13, 0), expected: new Date(2026, 4, 19, 16, 0) },
        { description: 'no later than 18:00 in the afternoon', now: new Date(2026, 4, 19, 16, 30), expected: new Date(2026, 4, 19, 18, 0) },
        { description: '09:00 the next day in the evening', now: new Date(2026, 4, 19, 20, 0), expected: new Date(2026, 4, 20, 9, 0) },
    ];

    for (const { description, now, expected } of defaultTimes) {
        it(`defaults to ${description} when no time is given`, () => {
            const { remindAt } = reminderHelper.createReminderSchedule({ timeInput: null, now, alertOffsetMinutes: 15 });

            expect(remindAt).to.deep.equal(expected);
        });
    }

    it('creates a reminder schedule with alert time', () => {
        const now = new Date('2026-05-19T00:00:00Z');
        const result = reminderHelper.createReminderSchedule({
            timeInput: '1h',
            now,
            alertOffsetMinutes: 15,
        });

        expect(result.remindAt.toISOString()).to.equal('2026-05-19T01:00:00.000Z');
        expect(result.alertAt.toISOString()).to.equal('2026-05-19T00:45:00.000Z');
    });

    it('returns null for invalid reminder schedules', () => {
        const result = reminderHelper.createReminderSchedule({
            timeInput: 'bad-time',
            now: new Date('2026-05-19T00:00:00Z'),
            alertOffsetMinutes: 15,
        });

        expect(result).to.equal(null);
    });
});
