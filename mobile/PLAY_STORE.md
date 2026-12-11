# Publishing Investraders on Google Play

Everything needed to fill in Play Console for `com.investraders.app`. Texts are ready to paste.

## 1. Order of operations

The app is a shell around www.investraders.net, so **the website must be deployed before the new app build reaches anyone** — otherwise Google sign-in, blocking, reporting and account deletion are missing inside the app.

1. Apply `supabase/migrations/20261211090000_account_deletion_and_safety.sql` in the Supabase SQL editor (project `earhypzdxwbohdncdzvz`).
2. In Supabase → Authentication → URL Configuration → **Redirect URLs**, add `investraders://auth-callback` (Google sign-in from the app returns there).
3. Deploy the website (push `main`; Vercel builds it). Check that https://www.investraders.net/privacy, /terms and /account-deletion open.
4. Build the app bundle: in `mobile/`, run `npx eas-cli build --platform android --profile production` (signs in to your Expo account; the version code increases automatically).
5. Play Console → Testing → **Internal testing** → create a release → upload the `.aab` from the EAS build page. Install it from the internal testing link on your own phone and run the checks in section 7.
6. **Closed testing** (required for personal developer accounts created after 13 Nov 2023): at least **12 testers opted in for 14 days in a row** before you can apply for production. Recruit 15 or more so a drop-out does not restart the clock, and ask them to actually open and use the app.
7. Apply for production access, then create the production release.

Organisation developer accounts skip step 6.

## 2. Store listing

**App name** (30 max): `Investraders`

**Category:** Business · **Tags:** Business, Networking, Investing (informational)

**Contact email:** contact@investraders.net · **Website:** https://www.investraders.net · **Privacy policy:** https://www.investraders.net/privacy

### French (default language: fr-FR)

**Short description** (78/80):
> Investisseurs, porteurs de projets et entreprises : trouvez le bon partenaire.

**Full description:**
> Investraders est le réseau qui met en relation innovateurs, entreprises, porteurs de projets et investisseurs, en Tunisie et à l’international.
>
> TROUVER LE BON INTERLOCUTEUR
> Le Matchmaker classe les investisseurs, fonds, projets et membres selon ce que vous recherchez : secteur, montant, stade, marché visé. Chaque score explique ses critères, et vous pouvez demander une mise en relation en un clic.
>
> UN ANNUAIRE DE L’INVESTISSEMENT
> • Réseau d’investisseurs et de fonds avec leur mandat (secteurs, tickets, stades)
> • Carte des projets d’investissement par gouvernorat
> • Publiez votre projet ou votre fiche investisseur
>
> DES CERCLES D’AFFAIRES
> Rejoignez les cercles de chambres de commerce, d’institutions et de communautés professionnelles : questions, discussions, événements et formations. La CCI Tunis y propose notamment un diagnostic des certificats d’export par produit et par pays.
>
> UN FIL D’ACTUALITÉ UTILE
> Partagez vos besoins de financement, vos recherches de partenaires ou de distributeurs, vos lancements de produits. Les publications qui expriment un besoin sont repérées pour vous proposer les bons contacts.
>
> MESSAGERIE ET RÉSEAU
> Connectez-vous avec d’autres membres et échangez en privé. Vous pouvez à tout moment signaler ou bloquer un membre.
>
> Investraders ne fournit pas de conseil en investissement et ne détient aucun fonds. Faites vos propres vérifications avant toute décision.

### English (en-US)

**Short description** (66/80):
> Connect innovators, companies and investors in Tunisia and beyond.

**Full description:**
> Investraders is the network that connects innovators, companies and project promoters with investors in Tunisia and internationally.
>
> FIND THE RIGHT COUNTERPART
> The Matchmaker ranks investors, funds, projects and members against what you are looking for — sector, amount, stage, target market. Every score explains its criteria, and you can request an introduction in one tap.
>
> AN INVESTMENT DIRECTORY
> • Investors and funds with their mandate (sectors, ticket sizes, stages)
> • Map of investment projects by governorate
> • Publish your project or your investor profile
>
> BUSINESS CIRCLES
> Join the circles of chambers of commerce, institutions and professional communities: questions, discussions, events and training. CCI Tunis offers an export-certificate guide by product and destination.
>
> A USEFUL FEED
> Share funding needs, partner or distributor searches and product launches. Posts that express a need are picked up to suggest the right contacts.
>
> MESSAGING AND NETWORK
> Connect with other members and talk privately. You can report or block any member at any time.
>
> Investraders does not provide investment advice and does not hold funds. Do your own due diligence before any decision.

### Arabic (ar) — optional

**Short description** (57/80):
> شبكة تربط المبتكرين والشركات بالمستثمرين في تونس وخارجها.

### Graphics (in `mobile/store/`)

| Asset | File | Play requirement |
|---|---|---|
| App icon | `store/icon-512.png` | 512 × 512 PNG |
| Feature graphic | `store/feature-graphic.png` | 1024 × 500 PNG/JPG |
| Phone screenshots | `store/screenshot-*.png` | 2–8 images, 1080 × 1920 |

## 3. App content (Policy → App content)

| Section | Answer |
|---|---|
| Privacy policy | https://www.investraders.net/privacy |
| Ads | No, the app does not contain ads |
| App access | **Some functionality is restricted.** Give the reviewers a working test account (email + password) whose onboarding is completed — create it yourself on the website. Instructions: "Sign in with email. The feed, circles, matchmaker, messages and settings are available after sign-in." |
| Content rating | Fill in the IARC questionnaire: category *Social / communication*. Users interact and share content: **Yes**. Users can share their location: **No**. Digital purchases: **No**. Unrestricted web access: **No** (only the Investraders site). Violence, sexual content, gambling, drugs: **No**. |
| Target audience | **18 and over** only. Not designed for children. |
| News app | **No** |
| Government app | **No** |
| Financial features | **The app does not provide any financial features** (it lists projects and investors for information; no trading, payments, loans or custody). |
| Health | No health features |
| Data safety | See section 4 |
| Account deletion | URL: https://www.investraders.net/account-deletion — in the app: Menu → Settings & privacy → Delete account |

## 4. Data safety form

**Does your app collect or share any of the required user data types?** Yes.
**Is all of the user data collected by your app encrypted in transit?** Yes.
**Do you provide a way for users to request that their data is deleted?** Yes — https://www.investraders.net/account-deletion

**Shared with third parties:** none. (Supabase, Vercel, Groq and Google act as service providers processing data on Investraders’ behalf, which Play does not count as sharing.)

**Collected** — answer for each type:

| Category → type | Required or optional | Purposes | Processed ephemerally |
|---|---|---|---|
| Personal info → Name | Required | App functionality, Account management | No |
| Personal info → Email address | Required | App functionality, Account management | No |
| Personal info → User IDs | Required | App functionality, Account management | No |
| Personal info → Phone number | Optional | App functionality (event/training registration, project contact) | No |
| Personal info → Other info | Optional | App functionality (headline, bio, company, location text, matching preferences) | No |
| Messages → Other in-app messages | Optional | App functionality | No |
| Photos and videos → Photos | Optional | App functionality | No |
| Photos and videos → Videos | Optional | App functionality | No |
| Files and docs | Optional | App functionality | No |
| App activity → App interactions | Required | App functionality, Analytics | No |
| App activity → Other user-generated content | Optional | App functionality, Fraud prevention, security and compliance | No |

Not collected: location, financial info, health, contacts, calendar, audio, web browsing history, device or other IDs, crash logs and diagnostics.

## 5. Store settings

- **Countries:** start with Tunisia, France, Belgium, Canada, the Gulf countries and Morocco, or all countries.
- **Pricing:** Free. No in-app purchases.

## 6. Release notes (first release)

> Première version de l’application Investraders : fil d’actualité, cercles d’affaires, matchmaker investisseurs–projets, annuaire de l’investissement et messagerie.

## 7. Checks on the internal-testing build (real phone)

These cannot be tested without a device:

- [ ] Google sign-in opens the phone’s browser, then returns to the app signed in.
- [ ] Email sign-in and sign-up work; the terms box must be ticked to sign up.
- [ ] Typing a message: the text box stays visible above the keyboard and the page is not pushed too far up.
- [ ] Top and bottom system bars: no content hidden behind them; the bottom strip follows light/dark mode.
- [ ] Photo upload from the gallery, and taking a photo for a story (camera permission prompt).
- [ ] Back button goes back in the app, then leaves it from the first screen.
- [ ] External links (a partner website, an email address) open outside the app.
- [ ] Menu → Settings & privacy → Blocked members and Delete account open.
- [ ] Airplane mode shows the “No connection” screen and “Try again” recovers.
