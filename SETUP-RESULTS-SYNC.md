# Share quiz results across every device (one-time setup, about 5 minutes)

Quiz results are saved in a **Google Sheet in your own Google account**. Every phone, tablet and computer running the app then sees the same results. You can also open the sheet yourself at any time.

Until you finish this setup, the app keeps working as before: results are saved on each device only.

---

## 1. Make the Google Sheet

1. Go to **sheets.google.com** and create a **blank spreadsheet**.
2. Name it, for example **Nightingales Quiz Results**.

## 2. Add the script

1. In the sheet, open **Extensions → Apps Script**.
2. Delete everything in the editor, then open **`google-apps-script/Code.gs`** from the app's folder and paste the whole file in.
3. Click 💾 **Save**.

## 3. Publish it as a web app

1. Click **Deploy → New deployment**.
2. Click the ⚙️ next to *Select type* and choose **Web app**.
3. Set:
   - **Description:** Quiz results
   - **Execute as:** **Me**
   - **Who has access:** **Anyone**
4. Click **Deploy**.
5. Google asks you to **Authorise access**. Pick your account. If you see *"Google hasn't verified this app"*, click **Advanced → Go to (your project) (unsafe)** → **Allow**. This message appears because it's your own script, not a published app.
6. **Copy the Web app URL.** It looks like `https://script.google.com/macros/s/AKfycb…/exec`.

## 4. Put the link in the app

1. On GitHub, open **`js/config.js`** and click ✏️.
2. Paste the URL between the quotes:
   ```js
   const RESULTS_SYNC_URL = "https://script.google.com/macros/s/AKfycb…/exec";
   ```
3. **Commit changes.**
4. Open **`index.html`**, change the version number in all seven `?v=…` links (for example `20261222-3` → `20261222-4`), and commit. This makes every browser load the new settings.

## 5. Check it works

1. Wait a minute, then open the app and do the quiz. The result screen should say **"✔ Result saved — your coach can see it on any device."**
2. Look in your Google Sheet. A **Results** tab now has the result in it.
3. In the app, open **Quiz → 📊 See all results**. It should say **"🌐 Online — the same results on every device."**
4. **Change the coach PIN straight away.** Tap **🔒 Coach: unlock to delete**, enter **1341**, then **Change coach PIN**. The new PIN works on every device.

---

## Good to know

- **Who can see results:** anyone who opens the app can see the list (as you asked). Only someone with the coach PIN can delete. The PIN is checked by your Google script, not in the browser, and after 5 wrong PINs, checks pause for 10 minutes.
- **No internet?** The result is kept on the device and sent automatically when it's back online. Players see a 📶 next to results that are still waiting.
- **Results from before setup** on any device are sent to the sheet once, the first time that device opens the updated app.
- **Your sheet is yours.** You can sort, filter or chart it in Google Sheets. Don't rename the **Results** tab or move its columns, because the app reads them. Deleting a row in the sheet deletes that result in the app.
- **If you change `Code.gs` later**, use **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**, so the same URL keeps working.
- **Players' names are stored in your Google account.** Use first names only if you prefer, and check this fits your club's data policy.
