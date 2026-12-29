const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('user-stat-command-service', () => {
    let UserStatStub;
    let userStatCommandService;

    beforeEach(() => {
        UserStatStub = {
            findOrCreate: sinon.stub(),
            increment: sinon.stub().resolves(),
        };

        userStatCommandService = proxyquire('../../services/user-stat-command-service.js', {
            '../dal/models/user-stat.js': UserStatStub,
            '../utils/logger.js': { error: sinon.stub() },
        });
    });

    it('increments a newly created user stat', async () => {
        const row = { id: 10 };
        UserStatStub.findOrCreate.resolves([row, true]);

        const res = await userStatCommandService.incrementUserStat('user1', 'brain');

        expect(UserStatStub.findOrCreate).to.have.been.calledWith({
            where: { userId: 'user1', stat: 'brain' },
            defaults: { count: 0 },
        });
        expect(UserStatStub.increment).to.have.been.calledWith('count', { where: { id: 10 } });
        expect(res).to.equal(row);
    });
});