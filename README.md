# Wayfarer

Personal travel atlas, journal, city diaries and rankings. The React/TypeScript source is in `app/`. The repository root contains the production build served by GitHub Pages and deployed by the manually triggered FTP workflow.

## Build

In `app/`, run `npm ci`, `npm run build` and `npm run lint`. Copy the contents of `app/dist/` to the repository root before deploying. Retain the workflow, scripts and app source. Old hashed assets can be removed after the deployment has been verified.

## Storage

The diary starts with example data. Use **My journal → Clear diary** to start fresh. Visits, pictures and preferences are stored in IndexedDB on the current browser. **Diary storage** offers JSON backup and restore.

Optional online accounts require HTTPS, PHP 8.1+ and PDO SQLite. Configure a writable private directory outside the web document root. Place `wayfarer-config.php` in the parent directory of the document root, or set the environment variables `WAYFARER_PRIVATE_DIR` and `WAYFARER_SETUP_TOKEN`. The configuration file returns an array with `data_dir` and `invite_token`. Use a long random invitation token, keep it private, and remove it after registering the intended account. Never commit the configuration or database. Online save and restore are explicit and use revision checks to prevent overwriting a newer copy. GitHub Pages cannot run PHP.

## Deployment

The manually triggered **Deploy to test hosting** workflow uses repository secrets `FTP_HOST`, `FTP_USERNAME`, `FTP_PASSWORD` and optional `FTP_DIRECTORY` (defaults to /). It uses unencrypted FTP by explicit hosting requirement. The script uploads files in stages, verifies checksums and retains backups of existing HTML entry points. Enable HTTPS on the host before using online accounts.

Map boundaries are based on Natural Earth, using detailed 10m data on zoom. Borders are displayed according to the source dataset. Sample Florence images are generated illustrations.
