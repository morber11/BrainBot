const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('decrement despair', () => {
    let cronJob;
    let MemberServiceStub;

    beforeEach(() => {
        MemberServiceStub = { findAll: sinon.stub(), update: sinon.stub() };
        cronJob = proxyquire('../../../../../functions/handlers/cron/decrement-despair-cron', {
            '../../../services/member-service': MemberServiceStub,
        });
    });

    it('lowers despair without going below zero', async () => {
        MemberServiceStub.findAll.resolves([
            { id: 1, despairCount: 5 },
            { id: 2, despairCount: 1 },
            { id: 3, despairCount: -1 },
        ]);

        await cronJob.fireOnTick();

        sinon.assert.calledWith(MemberServiceStub.update, 1, sinon.match({ despairCount: 3 }));
        sinon.assert.calledWith(MemberServiceStub.update, 2, sinon.match({ despairCount: 0 }));
        sinon.assert.calledWith(MemberServiceStub.update, 3, sinon.match({ despairCount: 0 }));
    });

    it('does not update members without despair', async () => {
        MemberServiceStub.findAll.resolves([{ id: 1, despairCount: 0 }]);

        await cronJob.fireOnTick();

        sinon.assert.notCalled(MemberServiceStub.update);
    });
});
