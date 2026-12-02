# RedUp Esports — Admin-editable website

## Open the website
1. Extract the ZIP.
2. Open `redup_esports_website/index.html` in Chrome or another modern browser.
3. Open **ADMIN** / the floating gear button.
4. Turn on **Edit Mode**. Select a visible item on the page; use the Content Manager controls to edit its text, replace its image, or delete it.

## Admin controls
- **Content Manager:** select text, images, cards, rows and content blocks; edit selected text, replace selected images, or delete the selected item.
- **Pages:** add custom pages, add content blocks, and delete custom pages.
- **Season 3:** the former Teams section is now Season 3, with separate **Teams** and **Players Ranking** tabs. Add team cards and player ranking rows from the admin panel; select an item and delete it through Content Manager.
- **Rotating homepage feature:** homepage Season 3 hero rotates through slides automatically. Edit the current slide, add/delete slides, upload hero artwork, and choose a 5-, 7- or 10-second interval.
- **Ads:** add sponsor slots, upload sponsor artwork, replace an existing selected ad image, and delete the last ad slot or selected item.
- **Links:** add or clear the Google registration form and point-table links.
- **Motion:** enable/disable animations and change animation speed.
- **Backup:** export/import a JSON backup.

## Important limitations
This is still a browser-side editor, not a secure hosted CMS. Changes and uploaded images are saved in the local storage of the browser/device where you make them. They do not automatically update a separately hosted copy or sync to other devices. Export backups regularly. Large image files can exceed browser storage limits; resize images before uploading.

The admin panel is not password-protected. For secure multi-device editing and automatic publishing, the next step is a backend with authentication and shared image storage (for example, Supabase) plus deployment configured to use it. Never put private service keys in frontend code.
