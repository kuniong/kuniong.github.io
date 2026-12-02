# Hung Q. Nguyen — Academic Personal Website

A lightweight static website for:

`https://kuniong.github.io`

The design is intentionally academic and restrained: clear typography, simple navigation, conventional content hierarchy, and no corporate-style hero graphics or marketing sections. Applied projects remain visible, but they are presented as research case studies rather than a commercial portfolio.

## Site structure

- **Home** — short academic profile, research interests, selected publications, selected applied research, news, and contact
- **Research** — three connected research themes with related papers and projects
- **Publications** — filterable publication list with brief contribution notes
- **Projects** — selected applied and industrial research at a confidentiality-safe level
- **Teaching (hidden from navigation)** — retained for possible future use
- **CV** — printable web CV
- **Work detail pages** — deeper explanations of selected papers and applied projects

The `/teaching/` and `/experience/` pages are retained but are not placed in the main navigation; professional appointments are also shown in the CV.

## Deploy to GitHub Pages

1. Create a public repository named exactly `kuniong.github.io`.
2. Upload the **contents of this folder** to the repository root.
3. Commit and push to `main`.
4. Open **Settings → Pages → Build and deployment**.
5. Choose **Deploy from a branch**, then `main` and `/(root)`.
6. Save.

The `.nojekyll` file is intentional. No build process is required on GitHub Pages.

## Preview locally

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Private analytics: setup and verification

The shared template loads a first-party consent script, not a banner. New visitors are not prompted or tracked. Only an opt-in under [Privacy & analytics](https://kuniong.github.io/privacy/#analytics-settings) on the live site loads the standard GA4 Google tag for **G-9V2LG2KYKD**. Existing, unexpired preferences are honored. Preview servers, file URLs, declined consent and Global Privacy Control do not enable analytics. No paid service, API secret, public dashboard or visitor counter is used.

To avoid passing arbitrary query data to Google, pages with unfamiliar query parameters skip analytics entirely. Ordinary UTM campaign values, numeric preview versions (`v`), and the numeric Tag Assistant flag (`gtm_debug`) are allowed. Do not include personal information in campaign labels. Enable email redaction under the stream’s **Redact data** settings as an additional safeguard.

1. **Check the stream and privacy settings.** In Google Analytics, open **Admin → Data streams → your web stream**. Match the measurement ID above. Under **Enhanced measurement**, enable **Outbound clicks** and **File downloads**. Page loads already generate `page_view`. For this static site, turn off history-based page views and unused enhancements such as site search and form interactions. Do not configure DOI resolvers or external PDF repositories as cross-domain destinations. Review property/account access, data sharing and event retention in Admin; give report access only to intended users. Do not enable Google signals, advertising links, or public reporting integrations.
2. **Verify consent on the deployed site.** In a fresh browser profile without a content blocker, open DevTools → Network (Preserve log). Browse without choosing: expect no banner, Google tag request, GA collection request or `_ga` cookie. Open **Privacy & analytics** in the footer, turn analytics off, and reload; it should stay off. Choose **Allow analytics** on that same page: expect one Google tag initialization and one page view for that document. Allowing again must not add another. Normal navigations generate one new page view each. Withdraw consent on the privacy page and navigate again: the site's GA cookies should be gone and no new measurement should occur. GPC and content blockers may intentionally prevent a positive test.
3. **Verify receipt in your private property.** Visit [Publications](https://kuniong.github.io/publications/) after opting in. In **Reports → Realtime**, look for the active user and page view. For individual events and parameters, connect your own browser with [Google Tag Assistant](https://tagassistant.google.com/) and open **Admin → DebugView**. Click one DOI link and one PDF link on Publications, returning to the site between clicks:

   | What to inspect | Event and filter |
   | --- | --- |
   | Page views and visitors | `page_view`; use Views, Active users and New users in reports. These measure consenting browsers, not an exact count of people. |
   | DOI clicks | `click` with `link_domain = doi.org` (also `dx.doi.org` if used); inspect `link_url` for the DOI. |
   | PDF downloads | `file_download` with `file_extension = pdf`; inspect `link_url` or `file_name`. Direct PDF visits, completed downloads and subsequent reading are not observable. |
   | Traffic sources | In **Reports → Acquisition → Traffic acquisition**, inspect **Session source / medium**. For a controlled test, open a new session at `/privacy/?utm_source=sitecheck&utm_medium=referral` and consent there. Landing pages visited before opt-in are not measured. Standard reports are not real-time. |

   Use the **same event and filter** in an Exploration for longer-term counts. An external PDF can produce both a generic outbound click and a file-download event; count only `file_download` for PDFs. Do not install a second tag, GTM click trigger, manual page-view call, or another file-download listener.

4. **Regressions before deploying.** Run `python build_site.py` and `python -m unittest discover -s tests`. All generated HTML, including standalone stories and the 404 page, must use the shared template. No live reports or credentials are required for the checks.

Official references: [basic consent mode](https://developers.google.com/tag-platform/security/concepts/consent-mode), [enhanced measurement and event parameters](https://support.google.com/analytics/answer/9216061), [Realtime](https://support.google.com/analytics/answer/9271392), and [DebugView](https://support.google.com/analytics/answer/7201382).

## Editing

For quick edits, change the generated HTML files directly.

For structured edits, modify `build_site.py` and run:

```bash
python -m pip install -r requirements.txt
python build_site.py
```

## Information still worth adding later

- A preferred permanent academic email address when available
- Current academic title and affiliation after an appointment change
- Talks and seminars, once there is enough material for a separate page
- Public code/data repositories for individual papers
- Company-approved quantitative outcomes, only where disclosure is explicitly safe

## Confidentiality choices

Industrial project pages intentionally omit client identities, proprietary data, operational parameters, internal screenshots, system architecture, reconstructive algorithm details, and non-public KPIs. They show the problem class, your role, broad methods, and the nature of the outcome.
