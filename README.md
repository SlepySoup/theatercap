# TheaterCap

Live captions on your phone for when a theater's caption device fails.

## Put it online (free, about 10 minutes)

### 1. Upload the files to GitHub

1. Sign in at [github.com](https://github.com) (make a free account if needed).
2. Click **+** (top right), then **New repository**. Name it `theatercap`, choose **Public**, and click **Create repository**.
3. On the next page, click **uploading an existing file**.
4. Open the unzipped `theatercap` folder on your computer. You need to see the hidden `.github` folder:
   - Mac: press **Cmd + Shift + .** (period) in Finder.
   - Windows: it is already visible.
5. Select everything **inside** the folder and drag it onto the GitHub page. Do not upload `node_modules` or `dist` if you see them.
6. Click **Commit changes**.
7. Check that `.github` is in the file list. If it is missing, click **Add file > Create new file**, type `.github/workflows/deploy.yml` as the name, paste in the contents of that file, and commit.

### 2. Turn on GitHub Pages

1. In the repository, open **Settings > Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open the **Actions** tab and click **Deploy to GitHub Pages**. The first run may show a red X because Pages was still off. Click **Run workflow > Run workflow**.
4. When it turns green (1 to 2 minutes), your app is live at `https://<username>.github.io/<repo>/`.

Any later change you commit to `main` goes live by itself.

### 3. Put it on your phone

**iPhone**

1. Open the address in **Safari**.
2. Tap **Share**, then **Add to Home Screen**.
3. On iOS 26 or later, turn **Open as Web App off**, then tap **Add**.

With that switch on, the app opens full screen, but iPhones often block speech recognition there and no captions appear. On older iOS there is no switch, so use a Safari tab for captions.

**Android**

1. Open the address in **Chrome**.
2. Tap the **⋮** menu, then **Install app** or **Add to Home screen**.

## Before the film

- **Test it at home** with a movie playing across the room. Open it once on Wi-Fi so the microphone is allowed and the app is saved on the phone.
- **You need a signal.** Phone browsers usually send microphone audio to Apple or Google to turn it into text.
- **Android:** set media volume to zero. Chrome can chime when listening restarts, and a web page cannot turn that off.
- **iPhone:** if captions are refused, turn on Settings > General > Keyboard > **Enable Dictation**.

## For developers

```bash
npm install
npm run dev
npm test
```

The microphone needs HTTPS or `localhost`. Captions follow the phone's language.
