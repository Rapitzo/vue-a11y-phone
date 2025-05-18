# Changelog

## 1.1.1

- Add `repository`, `homepage`, and `bugs` URLs pointing at `github.com/Rapitzo/vue-a11y-phone`
- Ship `LICENSE` and `CHANGELOG.md` in the tarball

## 1.1.0

- Country-aware national formatting (`useNationalFormat`, default on)
- Per-country length validation; new `update:valid` event and `validate()` method
- Strip leading zero from typed input (`stripLeadingZero`, default on)
- Optional native country names in dropdown (`showNativeNames`)
- Pointer-vs-keyboard heuristic so mouse users don't get focus jumped to the search field
- Exported helpers: `formatNational`, `getCountryMeta`, `getNativeName`, `isValidNationalNumber`
- Combobox accessibility now follows the WAI-ARIA APG pattern: DOM focus stays on the search input, only `aria-activedescendant` moves through options
- Fix: shared dial codes (e.g. `+1`) now resolve to the primary country (US over American Samoa)
- Fix: `package.json` declares `sideEffects: ["**/*.css"]` so consumer bundlers preserve the stylesheet
- Fix: source maps shipped in `dist/` for debuggability
- Tests: 52 unit and component tests covering formatting, validation, dropdown filtering, and a11y

## 1.0.2

- Fix: ISO2 country codes are lowercase end-to-end (1.0.1 silently broke `defaultCountry`, `preferredCountries`, `onlyCountries`, `ignoredCountries` due to a case mismatch)
- Fix: no flash of the wrong default country on first render
- Fix: cross-platform `postbuild` (the previous `cp` command failed on Windows)

## 1.0.1

- Initial release.
