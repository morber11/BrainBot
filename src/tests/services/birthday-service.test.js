const proxyquire = require('proxyquire');
const Sequelize = require('sequelize');

describe('birthday-service', () => {
    let birthdayService;

    beforeEach(async () => {
        const database = new Sequelize({ dialect: 'sqlite', storage: ':memory:', logging: false });
        const Birthday = proxyquire('../../dal/models/birthday.js', { '../database/database.js': database });

        birthdayService = proxyquire('../../services/birthday-service.js', {
            '../dal/models/birthday.js': Birthday,
        });

        await database.sync();
    });

    async function findUsersOn(date) {
        const birthdays = await birthdayService.findBirthdaysOn(date);

        return birthdays.map(({ guildId, userId }) => `${guildId} ${userId}`);
    }

    it('finds only the birthdays on the given day', async () => {
        await birthdayService.setBirthday({ guildId: 'guild-1', userId: 'user-1', month: 11, day: 4 });
        await birthdayService.setBirthday({ guildId: 'guild-1', userId: 'same-day-other-month', month: 10, day: 4 });
        await birthdayService.setBirthday({ guildId: 'guild-1', userId: 'same-month-other-day', month: 11, day: 5 });

        expect(await findUsersOn(new Date(2026, 10, 4))).to.deep.equal(['guild-1 user-1']);
    });

    it('replaces the birthday when it is set again', async () => {
        await birthdayService.setBirthday({ guildId: 'guild-1', userId: 'user-1', month: 11, day: 4 });
        await birthdayService.setBirthday({ guildId: 'guild-1', userId: 'user-1', month: 12, day: 5 });

        expect(await findUsersOn(new Date(2026, 10, 4))).to.deep.equal([]);
        expect(await findUsersOn(new Date(2026, 11, 5))).to.deep.equal(['guild-1 user-1']);
    });

    it('keeps a separate birthday for each server', async () => {
        await birthdayService.setBirthday({ guildId: 'guild-1', userId: 'user-1', month: 11, day: 4 });
        await birthdayService.setBirthday({ guildId: 'guild-2', userId: 'user-1', month: 12, day: 5 });

        expect(await findUsersOn(new Date(2026, 10, 4))).to.deep.equal(['guild-1 user-1']);
        expect(await findUsersOn(new Date(2026, 11, 5))).to.deep.equal(['guild-2 user-1']);
    });

    it('removes only the birthday of that user in that server', async () => {
        await birthdayService.setBirthday({ guildId: 'guild-1', userId: 'user-1', month: 11, day: 4 });
        await birthdayService.setBirthday({ guildId: 'guild-1', userId: 'user-2', month: 11, day: 4 });
        await birthdayService.setBirthday({ guildId: 'guild-2', userId: 'user-1', month: 11, day: 4 });

        const removedCount = await birthdayService.removeBirthday('guild-1', 'user-1');

        expect(removedCount).to.equal(1);
        expect(await findUsersOn(new Date(2026, 10, 4))).to.have.members(['guild-1 user-2', 'guild-2 user-1']);
    });

    it('finds 29 february birthdays on 28 february in a non leap year', async () => {
        await birthdayService.setBirthday({ guildId: 'guild-1', userId: 'user-1', month: 2, day: 29 });

        expect(await findUsersOn(new Date(2027, 1, 28))).to.deep.equal(['guild-1 user-1']);
    });

    it('finds 29 february birthdays only on their own day in a leap year', async () => {
        await birthdayService.setBirthday({ guildId: 'guild-1', userId: 'user-1', month: 2, day: 29 });

        expect(await findUsersOn(new Date(2028, 1, 28))).to.deep.equal([]);
        expect(await findUsersOn(new Date(2028, 1, 29))).to.deep.equal(['guild-1 user-1']);
    });
});
