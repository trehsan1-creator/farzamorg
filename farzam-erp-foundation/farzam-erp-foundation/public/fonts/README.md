# Self-Hosted Fonts (`public/fonts/`)

Place the licensed `Peyda` WOFF2 font files in this directory so the app runs with zero third-party font requests and full CSP compliance:

- `Peyda-Regular.woff2` (400)
- `Peyda-Medium.woff2` (500)
- `Peyda-SemiBold.woff2` (600)
- `Peyda-Bold.woff2` (700)
- `Peyda-ExtraBold.woff2` (800)

If the WOFF2 files are not yet copied in local development, the CSS font stack gracefully falls back to `Vazirmatn`, `IRANSansX`, `Tahoma`, and system UI fonts without causing layout shifts.
