function generateStatsTable(entries) {
    const header = { label: 'Command', value: 'Times run' };
    const maxLabel = Math.max(header.label.length, ...entries.map(e => e.label.length));
    const maxValue = Math.max(header.value.length, ...entries.map(e => e.value.length));
    const pad = (str, len) => str + ' '.repeat(len - str.length);

    let t = '';
    t += `${pad(header.label, maxLabel)} | ${pad(header.value, maxValue)}\n`;
    t += `${'-'.repeat(maxLabel)}-|-${'-'.repeat(maxValue)}\n`;

    entries.forEach(e => {
        t += `${pad(e.label, maxLabel)} | ${pad(e.value, maxValue)}\n`;
    });

    return t;
}

module.exports = { generateStatsTable };
