# Cook Up

Cook with what you have at home. Tap the ingredients in your kitchen and the app shows which meals you can make.

- 50 meals (20 Ethiopian, 30 modern) and 65 ingredients in English and Amharic
- Step-by-step cooking with timers
- Estimated calories, protein, carbs and fat per serving, from USDA food values ([details](docs/nutrition.md))
- Favorites and a page for what you ate today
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
| `www/app.js` | How the app works |
| `www/index.html` | Pages |
| `www/style.css` | Colors and layout |
| `www/img/` | Food photos |
| `scripts/` | Recipe check and offline file list |

## Add a built-in recipe

1. Add it to `R` in `www/recipes.js`. The comments there explain each field.
2. Put its photo in `www/img/`, or give it an Amharic name (`am`) and a cover color (`c`).
3. Run `npm test` to check it, then `npm run build`.

## Good to know

- Everything a person adds is saved on their own phone. There are no accounts and no server yet.
- Calories are estimates from USDA values for each ingredient. The recipes still need to be test-cooked.
- Fasting days follow the usual church rules. Muslim holidays are not included yet.
- The app needs a recent Android System WebView (version 123 or newer).

## Credits

- Food photos: [based.cooking](https://github.com/LukeSmithxyz/based.cooking), public domain
- Icons: [Lucide](https://lucide.dev), ISC license
- Fonts: Rubik and Noto Sans Ethiopic, SIL Open Font License (see `www/fonts`)
