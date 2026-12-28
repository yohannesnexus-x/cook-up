# Cook Up

Cook with what you have at home. Tap the ingredients in your kitchen and the app shows which meals you can make.

- 50 meals (20 Ethiopian, 30 modern) and 65 ingredients in English and Amharic
- Step-by-step cooking with timers
- Estimated calories and protein per serving
- Weekly plan, shopping list priced in Birr (ETB)
- Calendar with Ethiopian dates and Orthodox fasting days (ጾም)
- Your own recipes, ingredients and photos
- Light and dark themes
- Works offline

## Run it on a computer

You need [Node.js](https://nodejs.org) 22 or newer.

```
npm start
```

Then open http://localhost:8080.

## Mint 3 preview

Use Settings → Language to choose English or አማርኛ. The globe on the recipe and cooking screens switches language without restarting the active step or timer. Personal recipes stay in the language you used. Guided illustrations pause or replay independently of timers. With reduced motion enabled, the arrows move through still frames.

This private preview uses the separate Android package `et.cookup.mint3` and its own local storage. Keep the previous installation. To transfer your own recipes and ingredients use Settings → Copy mine in the old app, then Settings → Add copied here. Photos, pantry selections, plans, shopping lists, favorites and meal logs remain in the previous installation.

## Get the Android app

Every push to `main` builds a test APK on GitHub:

1. Open the **Actions** tab and choose the newest **Android app** run.
2. Download **cook-up-android** at the bottom of the page and unzip it.
3. Send `app-debug.apk` to your phone and open it.

Each run signs the APK with a new test key, so Android may refuse to install it over an older one. Uninstalling the old one deletes its saved data, so copy your recipes first in Settings.

This APK is for testing only. Google Play needs a signed release build.

To build it on your own computer, install Android Studio and run:

```
npm ci
npm run android
npx cap open android
```

## Files

| File | What it is |
| --- | --- |
| `www/recipes.js` | Built-in recipes and ingredients |
| `www/ui-am.js`, `www/languages.css` | Interface translations and layout |
| `www/catalog-am.js` | Amharic texts keyed by recipe and ingredient IDs |
| `www/guide.js`, `www/guide.css` | Illustrated cooking steps and motion controls |
| `www/app.js` | How the app works |
| `www/index.html` | Pages and styles |
| `www/img/` | Food photos |
| `scripts/` | Recipe check and offline file list |

## Add a built-in recipe

1. Add it to `R` in `www/recipes.js`. The comments there explain each field.
2. Put its photo in `www/img/`, or give it an Amharic name (`am`) and a cover color (`c`).
3. Add a matching entry to `www/catalog-am.js` with the Amharic title, description, waiting time if needed and one instruction per step. Add artwork in `www/guide.js` only where it matches the step.
4. Run `npm test` to check it, then `npm run build`.

## Good to know

- Everything a person adds is saved on their own phone. There are no accounts and no server yet.
- Calories are estimates from standard ingredient values. The recipes still need to be test-cooked.
- Fasting days follow the usual church rules. Muslim holidays are not included yet.
- The app needs a recent Android System WebView (version 123 or newer).

## Credits

- Food photos: [based.cooking](https://github.com/LukeSmithxyz/based.cooking), public domain
- Icons: [Lucide](https://lucide.dev), ISC license
- Fonts: Rubik and Noto Sans Ethiopic, SIL Open Font License (see `www/fonts`)
