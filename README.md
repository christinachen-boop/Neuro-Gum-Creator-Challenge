# Neuro Creator Challenge Dashboard

Creators type their TikTok handle and see their videos, GMV, current tier, and how far they are from the next reward.

## Files

| File | What it is | Do you edit it? |
|---|---|---|
| `config.js` | Challenge rules: dates, tiers, rewards, spots, links, do's/don'ts | Yes, when rules change |
| `data/creators.json` | Creator handle / GMV / videos | Replace it each data refresh |
| `update-data.html` | Turns the TikTok Shop export into `creators.json` | No, just use it |
| `index.html`, `style.css`, `app.js` | The page itself | No |
| `assets/neuro-logo-white.png` | Logo | No |

## Weekly data refresh

1. In TikTok Shop, export **Transaction Analysis – Creator List** for **challenge start date → today**.
2. Open `https://<your-username>.github.io/neuro-creator-challenge/update-data.html`, drop in the export, and click **Download creators.json**.
3. In this repo, open the `data` folder → **Add file → Upload files** → drop in `creators.json` → **Commit changes**.
4. Wait about 1 minute, then refresh the site.

Never upload the raw .xlsx export to this repo. It's public and the export contains commission and other private numbers.

## Share a creator's personal link

`https://<your-username>.github.io/neuro-creator-challenge/?h=theirhandle`
