# Contributing to QuoteCraft Studio

Thanks for helping make QuoteCraft Studio more useful for freelancers and small
businesses. Contributions of every size are welcome — bug reports, feature
ideas, documentation fixes and code.

## Good first contributions

- Add a currency or improve money formatting for a locale
- Improve accessibility (labels, focus order, contrast)
- Add a test case for the quote calculations in `tests/calculations.test.js`
- Improve the print/PDF layout
- Translate or clarify wording in the interface

## How to contribute

1. Fork this repository and clone your fork.
2. Create a branch: `git checkout -b feature/short-description`
3. Install dependencies: `npm install`
4. Make your change. Keep it focused — one feature or fix per pull request.
5. Run the checks: `npm test` and `npm run build`
6. Commit with a clear message, for example
   `feat: add AED currency option` or `fix: round tax to cents`.
7. Push your branch and open a pull request describing what changed and why.

## Guidelines

- Every feature must work without a backend, accounts or paid services.
- Never commit passwords, API keys or `.env` files.
- Keep the interface responsive on mobile, tablet and desktop.
- Add or update tests when you change calculation logic.
- Be kind and constructive in issues and reviews.

Not sure where to start? Open an issue with your idea first — questions are
welcome.
