function generateStatsTable(entries) {
    const header = { label: 'Command', value: 'Times run' };
    let maxLabel = header.label.length;
    let maxValue = header.value.length;

    for (const entry of entries) {
        maxLabel = Math.max(maxLabel, entry.label.length);
        maxValue = Math.max(maxValue, entry.value.length);
    }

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
