# Cultivate Your Future 🌱

A pixel-art garden adventure for planning 2027. A seed in a letter from your future self opens the gate to Everblossom Gardens. Grow four plants, choose four small habits and collect 31 photos and eight pixel-art keepsakes for your 2027 vision board.

![Pippin and Clover outside a garden cottage on the game's title screen](assets/preview.jpg)

## Play

Open [index.html](index.html) in a browser after downloading and extracting the project. The site runs on HTML, CSS and JavaScript without a build step or package install.

Choose **Grow my vision board** to read the letter, then step into the garden and follow the gold star. Tap the task at the bottom of the screen to walk to the next objective.

| Garden | Wish for 2027 | How the task helps |
| --- | --- | --- |
| Orchard Library | Grow intellectually | Put each lesson from Pippin’s guide into practice as you grow a Wisdom Apple. |
| Stillwater Sanctuary | Grow spiritually | Take a moment for prayer or gratitude at each dewdrop you gather for the Dawn Lily. |
| Helios Terrace | Grow physically | Dig for golden seeds with steady, repeated movements, like practicing a sport. |
| Lantern Grove | Grow socially | Practice reaching out by inviting three villagers to Plum’s lantern festival. |

When a plant blooms, choose a small habit that supports your wish and choose **Add to journal**. Open **Vision Board** to rearrange keepsakes, add stars and save a PNG. Use **Journal** to reread your invitation, track your habits, revisit butterfly letters and write to your future self.

Add the fourth bloom to see your completed vision board and a message from your future self. Choose **Save PNG** to download a 1920 × 1080 copy, or **View my vision board** to keep decorating. You can revisit the ending anytime with **Celebrate** on the completed board.

| Action | Keyboard | Mouse or touch |
| --- | --- | --- |
| Walk | WASD or arrow keys | Tap a destination or use the direction pad |
| Interact | E, Space or Enter | Select a character or object |
| Dig | Press Space repeatedly | Tap Dig |
| Open the map | M | Select Map |
| Pause or resume | P, outside text fields | Select Pause, then Resume |
| Rearrange the board | Focus the board and use Shift + arrows | Drag one keepsake onto another |

## Restart the garden

Choose **Pause → Restart progress**. Select **Cancel** to return to the pause menu or **Start over** to reset all four gardens, the vision board and the butterfly letters. Your intentions, check-ins, word of the year and personal letter stay in the journal unless you check the option to erase them too.

Restarting cannot be undone. Save a PNG first if you want a copy of the board. Downloaded images are unaffected.

## Progress and privacy

Progress, intentions and journal entries are stored in the browser’s local storage. The game has no account, analytics or cloud save. Opening a hosted copy after playing locally starts a separate save. Clearing the site's browser data can erase progress. The exported PNG includes the board and your chosen word for the year.

## Publish on GitHub Pages

1. Create a repository and upload the **contents** of this folder. Keep `index.html`, `assets/`, `game/`, `scripts/` and `styles/` together at the repository root. Include the dotfiles when uploading. Commit the files to `main`.
2. In **Settings → Pages**, select **Deploy from a branch**.
3. Select **main** and **/(root)**, then choose **Save**.
4. When deployment finishes, open the site link shown in Pages settings. Check that the title screen and the game both load.

See GitHub’s guides to [uploading files](https://docs.github.com/en/repositories/working-with-files/managing-files-in-a-repository/adding-a-file-to-a-repository) and [configuring the Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Project guide

| Path | Contents |
| --- | --- |
| `index.html` | Site navigation and the embedded game |
| `scripts/site.js` | Sound, full screen and game messages |
| `game/index.html` | Game entry point and script load order |
| `game/garden.js`, `game/habits.js` | Garden introductions, keepsake IDs, habit ideas and saved state |
| `game/walk.js`, `game/sprites.js`, `game/keys.js` | Movement, artwork and input |
| `game/planting.js` | Planting lessons, digging and keepsake reveals |
| `game/album.js`, `game/scrapbook.js` | Journal, scrapbook layout and export |
| `styles/` | Site, garden and scrapbook styles |
| `assets/` | Cover, scenery, icon, preview and keepsake pack |

### Changing the keepsakes

The original photos use IDs 1–31. Each garden also awards two pixel-art keepsakes, with IDs 32–39. Each entry in `assets/keepsakes.js` contains a labeled JPEG or WebP data URL so the board can be exported even when playing from disk. Replace the matching data URL and update its description in `game/habits.js`. Keep the IDs stable so existing saves still refer to the same slots. See [the keepsake inventory and credits](CREDITS.md) for the full list.

All bundled images are visible to people who download the repository. Use images you have permission to distribute and keep private journal exports outside the repository.
