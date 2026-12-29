const statsUtil = require('../../utils/stats-util.js');

describe('stats-util', () => {
    it('generateStatsTable produces a table string', () => {
        const entries = [
            { label: 'one', value: '1' },
            { label: 'two', value: '22' },
        ];

        const table = statsUtil.generateStatsTable(entries);

        expect(table).to.be.a('string');
        expect(table).to.include('Command');
        expect(table).to.include('Times run');
        expect(table).to.include('one');
        expect(table).to.include('22');
    });
});
