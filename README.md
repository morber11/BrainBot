# BrainBot
Simple Discord bot for brain spam. Made for a few friends.

Requires GLIBC 2.36

## Setup & Build

### YouTube playback

The `/play` and other audio commands use ``yt-dlp`` to extract the audio from a Youtube video. Docker installs the pinned ``yt-dlp`` release automatically. For local dev, install the current [yt-dlp release](https://github.com/yt-dlp/yt-dlp/releases) and either make the executable available on `PATH`:

```bash
yt-dlp --version
```

or set `YT_DLP_COMMAND` in `.env` to the executable path, for example `YT_DLP_COMMAND=C:/tools/yt-dlp.exe`

I will consider expanding to other services like soundcloud later

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Configure the bot**
   - copy `.env.example` to `.env` and set `BOT_TOKEN` and `CLIENT_ID`
3. **Configure database**
   - edit `src/config.json` with the file path for your SQLite database.
   - run migrations to create and update the required tables. this works on a new or existing database and is safe to run again:
     ```bash
     npm run db-run-migrations
     ```
4. **Start the bot**
   ```bash
   npm start
   ```

## Deploying

`npm run brain` pulls the latest code, builds the Docker image, runs the migrations and restarts the container

## Running tests

Run the entire test suite (Mocha/Chai/Sinon/Proxyquire) with:
```bash
npm test
```

