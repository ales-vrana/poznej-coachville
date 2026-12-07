# Nasazení: formulář pod primer videem (/video)

## Co se mění
- `video/index.html`: pod úvodním videem formulář (otázka na 3 řádky, e-mail, Odeslat). Zobrazí se od 20:00 přehrávání (i při přeskočení posuvníkem) a zůstane. Prohlížeč si pamatuje zobrazení i odeslání.
- `api/primer-odpoved.js`: Vercel funkce, která odpověď:
  1. přidá připnutou poznámku k nejnověji upravenému otevřenému dealu osoby s tímto e-mailem v Pipedrive (bez dealu k osobě; když osoba neexistuje, napíše to do notifikace),
  2. pošle přes Resend na ales@, katerina@, nela@, michaela@coachville.eu (reply-to = e-mail zájemce).

## 1. Klíče
- **Resend:** resend.com/api-keys → Create API key → Sending access, doména coachville.eu.
- **Pipedrive:** ikona profilu → Personal preferences → API → zkopíruj token.

## 2. Vercel → projekt poznej-coachville → Settings → Environment Variables (Production i Preview)
| Název | Hodnota |
|---|---|
| RESEND_API_KEY | klíč z Resendu |
| PIPEDRIVE_API_TOKEN | Pipedrive token |

Volitelně `NOTIFY_TO` (čárkou oddělené adresy) pro změnu příjemců bez zásahu do kódu.

## 3. Přestavět preview, otestovat, mergnout
1. Vercel → Deployments → poslední deployment větve `primer-formular` → ⋯ → Redeploy.
2. Preview odkaz z pull requestu + `/video?formular=1` → vyplnit testovací odpověď s e-mailem osoby, která má v Pipedrive otevřený deal.
3. Ověřit: e-mail dorazil všem čtyřem, v dealu je připnutá poznámka.
4. Anonymní okno bez `?formular=1`, přeskočit na 20:01: formulář se objeví.
5. Merge pull requestu → Vercel nasadí ostrou verzi.
Chyby: Vercel → Logs, řádek `primer-odpoved`.

## Až vyměníš video
Ve `video/index.html` přepsat ID a `h=` hash v `src` iframe. Kdyby nové video bylo kratší než 20 minut, změnit `data-show-at="1200"` (sekundy).

## Co není v této verzi
- Meta pixel událost po odeslání (změna pixelu vyžaduje tvé schválení).
- Ochrana proti spamu je skryté pole (honeypot). Pokud by chodil spam, přidáme Turnstile.
