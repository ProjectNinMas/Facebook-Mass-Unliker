
# FB Mass Unlike Pages

A userscript that unlikes and unfollows every Facebook page you've liked, with one button. It works through your liked pages one at a time, loads more as it scrolls, and clicks through any confirm menu Facebook shows.

> Not affiliated with or endorsed by Meta or Facebook. Use at your own risk. Unliking pages can't be undone in bulk.

## Requirements

- A desktop browser: Chrome, Edge, Firefox, Brave or Opera.
- A userscript manager extension: [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
- Facebook set to **English**. The script looks for buttons labelled "Following" and "Liked", so other languages won't match.

## Installation

1. Install Tampermonkey or Violentmonkey from your browser's extension store.
2. **Chrome, Edge and Brave only:** open the extension's details page (right-click the extension icon, choose **Manage extension**) and turn on **Allow User Scripts**. On older browser versions, turn on **Developer mode** on the extensions page instead. Without this, userscripts won't run.
3. Click this link to install the script, then click **Install** on the page that opens:

   **[Install fb-mass-unlike.user.js](https://github.com/YOUR-USERNAME/YOUR-REPO/raw/main/fb-mass-unlike.user.js)**

   If it doesn't install, you can add it by hand instead: open the extension's dashboard, create a new script, delete the template, paste in the contents of `fb-mass-unlike.user.js`, and save.

## Usage

1. Log in to Facebook and go to your liked pages: <https://www.facebook.com/pages/?category=liked>
2. Click the blue **Unlike all pages** button in the bottom-right corner.
3. Leave the tab open and in the foreground while it runs. The button turns red and shows a running count.
4. Click the button again at any time to stop. Click it once more to resume.

The script stops on its own when it scrolls to the bottom and finds no more pages. Reload the page afterwards to check that the list is empty. If a few are left, run it again.

## Settings

You can change these values near the top of the script in your userscript manager's editor:

| Setting | Default | What it does |
|---|---|---|
| `DELAY_MIN` | `150` | Shortest wait between unlikes, in milliseconds |
| `DELAY_MAX` | `400` | Longest wait between unlikes, in milliseconds |
| `MAX_EMPTY_SCROLLS` | `4` | How many scrolls with no new pages before the script stops |

## Troubleshooting

**The button doesn't appear.** Check that the script is enabled in your userscript manager and that the address is exactly `facebook.com/pages/?category=liked`. On Chrome-based browsers, check that **Allow User Scripts** is on (step 2 of the installation). Try reloading the page.

**It stops unliking partway through, or the unlikes come back after a reload.** Facebook is rate-limiting you. Wait a while (an hour or more), raise `DELAY_MIN` and `DELAY_MAX` to something like `1000` and `2500`, and run it again.

**It clicks nothing.** Facebook may have changed its page layout or button labels, or your Facebook language isn't English. Open an issue with a description of what the buttons on the page say.

## How it works

The script runs on every Facebook page but only shows its button on the liked-pages list, because Facebook changes pages without a full reload. When started, it finds the next visible "Following" or "Liked" button, clicks it, and confirms any menu that appears. Then it waits a short random delay before moving on. When no buttons are visible, it scrolls to the bottom to load more.

## License

MIT
