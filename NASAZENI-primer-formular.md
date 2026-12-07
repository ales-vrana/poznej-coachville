# Nasazení: formulář pod primer videem (/video)

## Co se mění
- `video/index.html`: pod úvodním videem formulář (otázka na 3 řádky, e-mail, Odeslat). Zobrazí se od 20:00 přehrávání (i při přeskočení posuvníkem) a zůstane. Prohlížeč si pamatuje zobrazení i odeslání.
- `api/primer-odpoved.js`: Vercel funkce, která odpověď:
  1. pošle přes Resend na ales@, katerina@, nela@, michaela@coachville.eu (reply-to = e-mail zájemce),
  2. uloží jako soubor do GitHub repa s archivem (`odpovedi/RRRR-MM/...md`),
  3. přidá připnutou poznámku k nejnověji upravenému otevřenému dealu osoby s tímto e-mailem v Pipedrive (bez dealu k osobě; když osoba neexistuje, napíše to do notifikace).

## 1. Založ soukromé repo pro archiv
Repo `poznej-coachville` je veřejné, odpovědi s e-maily do něj patřit nesmí (osobní údaje).
GitHub → New repository → `coachville-primer-odpovedi` → **Private** → zaškrtni "Add a README" → Create.

## 2. Vytvoř tokeny
- **GitHub:** Settings → Developer settings → Fine-grained tokens → Generate. Repository access: jen `coachville-primer-odpovedi`. Permissions: Contents = Read and write. Expirace podle sebe (připomínka v kalendáři před vypršením).
- **Resend:** API Keys → Create → Permission: Sending access, Domain: coachville.eu.
- **Pipedrive:** ikona profilu → Personal preferences → API → zkopíruj token.

## 3. Vercel → projekt poznej-coachville → Settings → Environment Variables (Production i Preview)
| Název | Hodnota |
|---|---|
| RESEND_API_KEY | klíč z Resendu |
| GITHUB_LOG_TOKEN | GitHub token |
| GITHUB_LOG_REPO | `ales-vrana/coachville-primer-odpovedi` |
| PIPEDRIVE_API_TOKEN | Pipedrive token |

Volitelně `NOTIFY_TO` (čárkou oddělené adresy) pro změnu příjemců bez zásahu do kódu.

## 4. Nasazení
Mergni větev `primer-formular` do `main` (nebo nech Vercel postavit preview z větve a otestuj nejdřív tam).

## 5. Test po nasazení
1. Otevři `https://poznej.coachville.eu/video?formular=1` (formulář se ukáže hned, bez čekání 20 minut).
2. Vyplň testovací odpověď a e-mail osoby, která v Pipedrive má otevřený deal.
3. Ověř: e-mail dorazil všem čtyřem, v repu přibyl soubor, v dealu je připnutá poznámka.
4. Otevři stránku v anonymním okně bez `?formular=1`, pusť video a přeskoč na 20:01: formulář se objeví.
5. Chyby uvidíš ve Vercel → Logs (řádek `primer-odpoved` ukazuje výsledek e-mailu, GitHubu a Pipedrive).

## Až vyměníš video
Stačí ve `video/index.html` přepsat ID a `h=` hash v `src` iframe. Kdyby nové video bylo kratší než 20 minut, změň `data-show-at="1200"` (sekundy).

## Co není v této verzi
- Meta pixel událost po odeslání (změna pixelu vyžaduje tvé schválení).
- Ochrana proti spamu je skryté pole (honeypot). Pokud by chodil spam, přidáme Turnstile.
