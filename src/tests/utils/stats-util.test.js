const statsUtil = require('../../utils/stats-util.js');

describe('stats-util', () => {
    it('lines up every row of the table', () => {
        const entries = [
            { label: 'a label longer than the header', value: '1' },
            { label: 'two', value: '22' },
        ];

        const table = statsUtil.generateStatsTable(entries);

        const rows = table.split('\n').filter(Boolean);
        const rowLengths = rows.map(row => row.length);

        expect(rows).to.have.length(4);
        expect(rows[0]).to.include('Command').and.include('Times run');
        expect(rows[2]).to.include('a label longer than the header').and.include('1');
        expect(rows[3]).to.include('two').and.include('22');
        expect(new Set(rowLengths).size).to.equal(1);
    });
});
