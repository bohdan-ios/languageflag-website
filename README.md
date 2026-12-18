# LanguageFlag

> Know your language at a glance — a tiny menu bar app that shows your active keyboard layout as a flag.

🇺🇸 🇺🇦 🇪🇸 — switch layouts, see the flag instantly.

**Free for Mac.**

[Download ZIP](https://github.com/bohdan-ios/LanguageFlag/releases/latest/download/LanguageFlag.zip) · [Install via Homebrew](#install-via-homebrew) · [Website](https://languageflag.bohdanios.com/)

---

## Install via Homebrew

```bash
brew install --cask bohdan-ios/languageflag/languageflag
```

## Mac App Store

The production workflow checks the US catalog and public product page on each deployment and every six hours until launch. The first successful check replaces “Coming soon” with the official Mac App Store badge. Scheduled runs skip publishing while the listing is pending and after the badge is live. Run the deploy workflow manually on `main` to check sooner.

To preview the released layout locally, set `MAC_APP_STORE_AVAILABLE=true` when running the site build. Both layouts keep the direct ZIP and Homebrew options.

## Requirements

- macOS 12 or later

## License

Part of the LanguageFlag project.
