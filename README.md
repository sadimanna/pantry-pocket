# Pantry Pocket

A mobile-first pantry and shopping-list tracker made with plain HTML, CSS and JavaScript. Keep an inventory, add items to a "Need to buy" list, and check out your groceries to refill your pantry.

**No backend, accounts, API keys, external libraries or database are required.** The app can run as a static site on GitHub Pages, or as a self-contained HTML file. Each browser/device has its own pantry; nothing is automatically synchronized.

## Quick start

- **Recommended:** Publish the files on GitHub Pages (instructions below), then open the Pages address in your phone's browser.
- **Without hosting:** Open `Pantry-Pocket.html` in a browser that supports local HTML files. Keep the file in a permanent location, such as Downloads, and open the same copy in the same browser. Some mobile file viewers, especially on iOS, do not run local HTML/JavaScript or permit persistent browser storage. If this happens, use the GitHub Pages version instead.

The first time you open the app, choose **Start empty** for your own list or **Use the starter list** for the 69 optional grocery items from the original notebook. The starter list includes nine items marked for purchase; unrecorded pantry quantities start as unknown.

## Using Pantry Pocket

### 1. Manage the pantry

1. Open **Pantry**.
2. Tap **Add item**, enter a name, category, unit and current quantity, and save.
3. Use a quantity of zero if you have run out, or leave the stock field empty if you don't know the quantity.
4. Tap the three-dot menu beside any item to edit its name, category, unit or quantities, or to delete it.
5. Search for items, select a category, or use the stock filters.

### 2. Shop and refill

1. Tap **+ Buy** beside a pantry item and enter how much you need. You can also add an item directly from **Need to buy**.
2. Open **Need to buy** to see your shopping list. Tap a quantity to change it or remove an item.
3. Tick the items you have purchased, then tap **Check out**.
4. Only the checked items are removed from the shopping list and their purchased quantities are added to the pantry. If stock was unknown, it starts with the amount purchased.
5. The pantry opens with the **Recently refilled** filter so you can review the changes.

### 3. Add and organize categories

Available built-in categories include **Food**, **Toiletries**, **Medicine**, **Household**, detailed grocery categories, and **Other**.

You do not need to edit any code to add your own categories:

- Open the top-right **⋯ (Settings)** menu and select **Manage categories**.
- Enter a name such as `Personal care`, `Cleaning supplies`, `Pet supplies`, or `First aid`, then tap **Add category**.
- When adding or editing an item, select the category from the drop-down. You can also select **+ New category** directly in the item form.
- Use the category filter on either list to view items in that category.
- In **Manage categories**, custom categories can be renamed or deleted. Deleting one moves its items to **Other**, preserving their stock and shopping quantities. Built-in categories remain available.

Custom categories are local to your browser and included in full pantry backups. When you import a shopping-list item with a new category, that category is added automatically if the item is new.

## Share the app with friends

### Share a GitHub Pages link (recommended)

Once your GitHub Pages website is published, copy the actual website link and send it via WhatsApp, email or any messaging app. Anyone with access to the published site can open it on their phone, choose a starting pantry and install it using the instructions below.

The application code and optional starter grocery list are public if the repository and Pages site are public; individual pantry contents and shopping-list changes remain in each browser. Do not commit personal backup files to a public repository.

### Share the standalone file (no hosting)

Send `Pantry-Pocket.html` as a document in WhatsApp. The recipient should download it and open it in a compatible browser rather than relying on the WhatsApp file preview. The hosted version also provides **Settings → Download standalone app**.

The local file is not a conventional installable PWA; local-file storage and home-screen shortcuts vary by browser. Use the hosted HTTPS version for the most reliable mobile installation experience.

## Share only your shopping list

You can send a shopping list without sharing your whole pantry:

1. Open **Need to buy**, then tap **Share list**.
2. Review the outstanding items.
3. Tap **Share file** if your browser supports sharing files, or **Download list file**.
4. In WhatsApp, attach the downloaded `pantry-pocket-shopping-YYYY-MM-DD.json` as a **document**.
5. The recipient should download the file, open their own Pantry Pocket, go to **Need to buy → Import list**, choose the file, review the merge, and confirm.

The file contains only unchecked shopping-list items, categories, units and requested quantities. It does not contain pantry stock, purchase history or personal identifiers. If your list includes medicine or other sensitive items, only send it to someone you intend to share that information with.

### How the import merges items

- New items enter the recipient's pantry with unknown stock and appear in their shopping list.
- Matching names are merged using the **larger** requested quantity instead of summing quantities. Compatible kg/g and L/ml units are converted.
- Existing pantry quantities are never overwritten by a shopping-list import.
- Items already checked on the recipient's list and incompatible units are skipped and shown in the preview. Resolve them manually if needed.
- Importing the same list twice will not double its quantities.
- Use the latest version of the app when sharing custom categories; older copies may reject previously unknown category names.

## Install the app on mobile (GitHub Pages or other HTTPS static hosting)

After publishing, open the website online at least once. The included web app manifest and service worker support installation and caching the app files for offline use on supported browsers.

**Android (Chrome)**

1. Open your published Pages URL in Chrome.
2. Open the browser menu (three dots).
3. Choose **Install app**, **Install and create shortcut**, or **Add to home screen** (wording varies by version).
4. Confirm the prompt and use the Pantry Pocket icon on your home screen.

**iPhone (Safari)**

1. Open your published Pages URL in Safari.
2. Open the Share menu (in some versions, open the page menu first).
3. Choose **Add to Home Screen**. If available, enable **Open as Web App**.
4. Tap **Add**, and launch Pantry Pocket from your home screen.

No APK, App Store submission or native app installation is needed. The initial visit and application updates need an internet connection; cached offline operation depends on browser support and storage availability.

Official guides:
- [Install web apps in Chrome on Android](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en)
- [Add a website to the iPhone Home Screen](https://support.apple.com/en-in/guide/iphone/iph42ab2f3a7/ios)

## Publish for free with GitHub Pages

GitHub Pages serves static files over HTTPS without requiring you to maintain a server. With GitHub Free, use a **public repository**.

### Upload using the GitHub website

1. Create a new GitHub repository, for example `pantry-pocket`. Choose Public if you intend everyone to access it and use GitHub Free.
2. Download the repository ZIP and extract it. Upload the **contents** of the extracted folder; `index.html` and `README.md` must be at the repository root, not inside another enclosing directory. Do not upload the ZIP alone. Leave GitHub's initial README option unchecked if creating a new repo.
3. In the repository, open **Add file → Upload files**, select the extracted files and folders, and commit them to `main`. If hidden files are not shown, the included `.nojekyll` file is optional for this simple project.
4. Open the repository's **Settings → Pages**. Under Build and deployment, choose **Deploy from a branch**.
5. Select **main** and **/(root)**, then save.
6. Once GitHub Pages has deployed, copy the actual site URL shown in the Pages settings. For a normal project repository, it typically looks like:

   `https://YOUR-USERNAME.github.io/pantry-pocket/`

7. Open that **website URL**, not the GitHub repository's code page, on your phone. Share the website link with friends.

HTTPS is important for service workers and installable web apps. If GitHub offers an **Enforce HTTPS** option, leave it enabled. The app uses relative asset paths so it works in a project repository subdirectory.

For the latest Pages instructions, see [GitHub Pages publishing source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [GitHub Pages quickstart](https://docs.github.com/en/pages/quickstart).

### Optional: upload using Git on a computer

If you prefer the command line, extract the ZIP, open a terminal in its folder, and create an empty repository on GitHub first:

```bash
git init
git add .
git commit -m "Add Pantry Pocket"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/pantry-pocket.git
git push -u origin main
```

Then configure Pages as described above. Replace the example GitHub username and repository name with yours. GitHub may ask you to authenticate.

## Back up and move your data

Each installation stores pantry changes in local browser storage. A different domain, browser, device or standalone file may have a separate storage area. Clearing site data or removing browser storage may erase the list.

- Open **Settings → Export backup** to download a complete JSON file containing your pantry, shopping list, and custom categories.
- On another device or a newly published domain, open **Settings → Restore backup**, choose the full backup, and confirm replacing the current data.
- Use shopping-list sharing, not a full backup, when you only want to send the items needed to buy.

Before switching from an older copy of Pantry Pocket to GitHub Pages, export your existing backup first and restore it on your new Pages website. Keep periodic backups. Newer versions can read the earlier version-1 full-backup format.

## Source code and customization

Everything necessary to run the hosted app is in the repository root:

| File | Purpose |
| --- | --- |
| `index.html` | Main interface |
| `style.css` | Mobile-friendly appearance |
| `app.js` | Pantry, checkout, settings, local storage and UI |
| `categories.js` | Built-in categories and category validation |
| `share.js` | Shopping-list export, validation, quantity conversion and merge |
| `manifest.webmanifest` | App name, icon, start address and standalone display |
| `sw.js` | Offline app-shell caching |
| `icon-192.png`, `icon-512.png` | Home-screen app icons |
| `Pantry-Pocket.html` | Generated single-file, offline-friendly edition |
| `scripts/build-portable.py` | Rebuilds the single-file edition |
| `tests/` | Node.js tests for categories, merging, local storage and UI logic |

### Add built-in categories for every new installation

Most people should add their own categories through the app. If you maintain the repository and want to ship extra **built-in** categories by default:

1. Edit `categories.js`.
2. Find the `defaults` array. Add a unique `[name, emoji]` pair, for example:

   ```js
   ["Pet supplies", "🐾"],
   ["Stationery", "✏️"],
   ["Cleaning supplies", "🧽"],
   ```

3. Keep the existing categories and **Other**, unless you intentionally migrate affected items.
4. To add sample grocery items, edit `seedRows` in `app.js`. Use a category from `defaults`, an item name, an allowed unit, and optionally a quantity to buy. These defaults affect new starter lists only; they do not replace users' saved stock.
5. If distributing the standalone HTML edition, regenerate it with Python 3:

   ```bash
   python scripts/build-portable.py
   ```

6. When changing cached app assets, increment the app-shell cache version in `sw.js` (for example, change `v3` to `v4`), then commit the updated files. Existing devices will receive the new files when they reconnect and refresh.

### Test changes locally

No build tooling is required for the hosted version. With Python 3 installed, you can run a temporary static test server from the repository folder:

```bash
python -m http.server 8000
```

Open `http://localhost:8000` on that computer. This is only an optional developer preview, not a requirement for using the published app. A local HTML file can also be opened directly for basic testing.

If Node.js is installed, run the included tests:

```bash
node tests/pantry.test.js
```

The tests exercise category creation/management, old backup migration, list imports and checkout logic in a simulated browser environment. Test installation and local file storage on actual target devices separately.

## Privacy and limitations

- No backend, tracking scripts, or account system are part of Pantry Pocket.
- The host serves the app code; pantry data remains in the browser unless you explicitly export it.
- GitHub Pages is static hosting, not a server/database for pantry records.
- No real-time sync is offered, and backups are not automatic.
- Local file viewers, private browsing, device storage policies, and operating system versions can affect persistent storage, file downloads, and install options.
- If an app update seems stale, reconnect and reload it. Export a backup before clearing any site data.
- The public repository includes only the application and optional starter items—not your live pantry inventory.

If you plan to accept outside contributions or permit redistribution of your repository, choose and add a license appropriate to your preference.
