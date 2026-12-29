const fs = require('fs');
const path = require('path');
const logger = require('../../utils/logger.js');

// files without a number prefix run last
function getMigrationOrder(file) {
    const match = file.match(/^(\d+)-/);

    if (!match) {
        return Number.MAX_SAFE_INTEGER;
    }

    return parseInt(match[1], 10);
}

function compareMigrationFiles(a, b) {
    const orderA = getMigrationOrder(a);
    const orderB = getMigrationOrder(b);

    if (orderA !== orderB) {
        return orderA - orderB;
    }

    return a.localeCompare(b);
}

async function run() {
    try {
        logger.info('Starting migrations...');

        const migrationsDir = path.join(__dirname, '..', 'migrations');
        const migrationFiles = fs.readdirSync(migrationsDir).filter(file => file.endsWith('.js'));

        migrationFiles.sort(compareMigrationFiles);

        if (migrationFiles.length === 0) {
            logger.info('No migration files found.');
            return;
        }

        for (const file of migrationFiles) {
            const migrationPath = path.join(migrationsDir, file);
            logger.info(`Running migration: ${file}`);

            let migration;
            try {
                migration = require(migrationPath);
            } catch (err) {
                logger.error(`Failed to load migration ${file} from ${migrationPath}:`, err);
                throw err;
            }

            if (migration && typeof migration.Up === 'function') {
                try {
                    await migration.Up();
                } catch (err) {
                    logger.error(`Migration ${file} failed:`, err);
                    throw err;
                }
            } else {
                logger.warn(`Skipping ${file}: no Up() export found.`);
            }
        }

        logger.info('Migrations complete');
    } catch (err) {
        logger.error('Error during migrations:', err);
        process.exit(1);
    }
}

run();