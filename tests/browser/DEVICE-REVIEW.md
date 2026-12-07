# Native device review

Run on actual iOS Safari and Android Chrome before significant mobile releases and when automated checks or user reports indicate a device-specific problem. Record device, OS/browser version, deployed URL, date, result and reproduction evidence in a GitHub issue when a failure occurs. Do not submit real feedback merely to test the form.

- Open By Date, Places and Month; rotate portrait to landscape and back.
- Open filters, select multiple genres, clear them; verify no unsolicited native date picker.
- Open the date picker intentionally, choose a date and dismiss it.
- Scroll a long list; confirm sticky navigation stays usable as browser chrome changes.
- Open event details, scroll within them, close and verify focus/scroll position.
- Use event sharing, inspect the native share sheet and cancel without sending.
- Exercise keyboard appearance/dismissal in available text controls, zoom and text enlargement.
- Check VoiceOver or TalkBack navigation and accessible names on key controls.

Playwright WebKit and Chromium do not reproduce all native OS interactions. Record untested devices explicitly; do not claim native coverage from emulation.
