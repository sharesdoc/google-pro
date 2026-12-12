# Google Pro Personal
[简体中文](README.md) · [Security](SECURITY.md) · [Design](docs/REFACTOR-PLAN.md)

A local bilingual Chrome extension to open official Google plans and eligible offers, account, membership, subscription and order pages, and record a renewal date manually. **This candidate does not change eligibility or transactions, or automatically claim offers.** Original research code remains in Git history. Official eligibility, prices, billing and subscription status are determined by Google. Not affiliated with Google.

## Install the candidate
1. Obtain this branch at the reviewed commit; stop the legacy batch program and disable the old extension.
2. Open chrome://extensions/ in Chrome, enable Developer mode, and load the extension directory.
3. Check that storage is the only permission. Stop if additional permissions or load errors appear.
4. Open the popup, switch language, save a fictional date, reopen to verify, or clear settings.
No Python, npm, background service, administrator privilege or third-party application proxy is required. Use a Chrome version supporting MV3; Windows/macOS/Linux compatibility requires actual testing.

## Use and maintenance
Sign in, verify eligibility and confirm payment yourself on official Google pages. The extension does not read web pages, passwords, verification codes, cards, cookies or subscription results. Renewal notes are manual, not synced and have no background reminders; update or clear after switching accounts. Clearing settings does not change your official account or subscription. Clear before removing via Chrome. Check permissions and schema before upgrading; a changed unpacked path may change the extension ID. For failures check Chrome version, load directory, extension errors and local storage. Do not add third-party proxies or disable TLS to fix inaccessible official pages.
## Development tests
Node 22+ only for development tests: `node --test tests/*.test.mjs` (or name each test file on Windows), no npm install. Browser, platform and dynamic network checks are separate gates; see docs/design/I-TEST-ACCEPTANCE.md. Candidate status is not release acceptance.

## Main branch delivery status
This candidate is delivered to main at the user's explicit request. Source delivery does not constitute a production release or full runtime acceptance. The original offer-related code remains in Git history and is not part of the new runtime. See [the implementation report](docs/IMPLEMENTATION-REPORT.md) for outstanding browser, network and independent-review gates.
