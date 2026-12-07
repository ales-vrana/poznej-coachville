// Vercel Serverless Function: POST /api/primer-odpoved
// Prijme odpoved zajemce z formulare pod primer videem (/video) a:
//   1) posle notifikaci pres Resend na obchodni tym,
//   2) ulozi odpoved jako soubor do GitHub repa (archiv "napevno"),
//   3) prida poznamku do Pipedrive (otevreny deal osoby s timto e-mailem, jinak osoba).
//
// Promenne prostredi (Vercel -> Settings -> Environment Variables):
//   RESEND_API_KEY        povinne
//   GITHUB_LOG_TOKEN      fine-grained token s pravem Contents: Read and write na log repo
//   GITHUB_LOG_REPO       napr. "ales-vrana/coachville-primer-odpovedi" (SOUKROME repo)
//   GITHUB_LOG_BRANCH     volitelne, vychozi "main"
//   PIPEDRIVE_API_TOKEN   API token uzivatele v Pipedrive (Nastaveni -> Osobni preference -> API)
//   NOTIFY_TO             volitelne, carkou oddelene adresy (prepise vychozi seznam)
//   NOTIFY_FROM           volitelne, vychozi "CoachVille notifikace <notifikace@coachville.eu>"

const QUESTION =
  'Jaký konkrétní výsledek chceš získat ze strategického setkání? Co by pro tebe bylo užitečné?';

const DEFAULT_TO = [
  'ales@coachville.eu',
  'katerina@coachville.eu',
  'nela@coachville.eu',
  'michaela@coachville.eu',
];

const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Diakritika jako HTML entity: spravne zobrazeni v Seznamu, Gmailu, Outlooku i Apple Mailu.
function toEntities(s) {
  let out = '';
  for (const ch of s) {
    const cp = ch.codePointAt(0);
    out += cp < 128 ? ch : `&#${cp};`;
  }
  return out;
}

function pragueTime(d) {
  return new Intl.DateTimeFormat('cs-CZ', {
    timeZone: 'Europe/Prague',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { return {}; }
}

// ---------- Pipedrive ----------
async function savePipedrive({ email, answer, when }) {
  const token = process.env.PIPEDRIVE_API_TOKEN;
  if (!token) return { ok: false, skipped: true, info: 'PIPEDRIVE_API_TOKEN není nastavený' };

  const base = 'https://api.pipedrive.com';
  const q = (u) => `${u}${u.includes('?') ? '&' : '?'}api_token=${encodeURIComponent(token)}`;

  const sRes = await fetch(
    q(`${base}/api/v2/persons/search?term=${encodeURIComponent(email)}&fields=email&exact_match=true&limit=5`)
  );
  if (!sRes.ok) throw new Error(`Pipedrive search ${sRes.status}`);
  const sJson = await sRes.json();
  const items = (sJson.data && sJson.data.items) || [];
  if (!items.length) return { ok: false, notFound: true, info: 'Osoba s tímto e-mailem v Pipedrive nenalezena' };

  const person = items[0].item;
  const personId = person.id;

  // Nejnoveji upraveny otevreny deal teto osoby
  let deal = null;
  const dRes = await fetch(q(`${base}/v1/persons/${personId}/deals?status=open&limit=50`));
  if (dRes.ok) {
    const dJson = await dRes.json();
    const deals = dJson.data || [];
    deals.sort((a, b) => String(b.update_time || '').localeCompare(String(a.update_time || '')));
    deal = deals[0] || null;
  }

  const content =
    `<b>Odpověď po zhlédnutí primer videa</b> (${escapeHtml(when)})<br>` +
    `<i>${escapeHtml(QUESTION)}</i><br><br>` +
    escapeHtml(answer).replace(/\r?\n/g, '<br>');

  const noteBody = { content, person_id: personId };
  if (deal) {
    noteBody.deal_id = deal.id;
    noteBody.pinned_to_deal_flag = 1;
  } else {
    noteBody.pinned_to_person_flag = 1;
  }

  const nRes = await fetch(q(`${base}/v1/notes`), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(noteBody),
  });
  if (!nRes.ok) throw new Error(`Pipedrive note ${nRes.status}`);

  return {
    ok: true,
    personId,
    personName: person.name,
    dealId: deal ? deal.id : null,
    dealTitle: deal ? deal.title : null,
    info: deal
      ? `Poznámka připnuta k dealu „${deal.title}“ (ID ${deal.id})`
      : `Osoba ${person.name} nemá otevřený deal, poznámka připnuta k osobě (ID ${personId})`,
  };
}

// ---------- GitHub log ----------
async function saveGithub({ email, answer, now, meta }) {
  const token = process.env.GITHUB_LOG_TOKEN;
  const repo = process.env.GITHUB_LOG_REPO;
  const branch = process.env.GITHUB_LOG_BRANCH || 'main';
  if (!token || !repo) return { ok: false, skipped: true, info: 'GITHUB_LOG_TOKEN / GITHUB_LOG_REPO nejsou nastavené' };

  const iso = now.toISOString();
  const month = iso.slice(0, 7);
  const stamp = iso.replace(/[:.]/g, '-');
  const safeMail = email.toLowerCase().replace(/[^a-z0-9@._-]/g, '_');
  const rand = Math.random().toString(36).slice(2, 7);
  const path = `odpovedi/${month}/${stamp}_${safeMail}_${rand}.md`;

  const md =
    `---\n` +
    `datum: ${iso}\n` +
    `email: ${email}\n` +
    `zdroj: poznej.coachville.eu/video\n` +
    `cas_videa_s: ${meta.videoSeconds ?? ''}\n` +
    `utm: ${JSON.stringify(meta.utm || {})}\n` +
    `---\n\n` +
    `**${QUESTION}**\n\n` +
    `${answer}\n`;

  const res = await fetch(`https://api.github.com/repos/${repo}/contents/${encodeURI(path)}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'poznej-coachville-primer-form',
    },
    body: JSON.stringify({
      message: `Odpověď po primer videu: ${email}`,
      content: Buffer.from(md, 'utf8').toString('base64'),
      branch,
    }),
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const json = await res.json();
  return { ok: true, url: json.content && json.content.html_url, info: path };
}

// ---------- Resend ----------
function buildEmail({ email, answer, when, pd }) {
  const subject = `Zájemce ${email} si přehrál primer video a zapsal odpověď`;

  let pdLine;
  if (pd && pd.ok && pd.dealId) {
    pdLine = `Pipedrive: odpověď uložena jako poznámka k dealu <a href="https://coachville.pipedrive.com/deal/${pd.dealId}" style="color:#394A82;">${escapeHtml(pd.dealTitle || 'deal ' + pd.dealId)}</a>.`;
  } else if (pd && pd.ok) {
    pdLine = `Pipedrive: osoba nemá otevřený deal, poznámka uložena k <a href="https://coachville.pipedrive.com/person/${pd.personId}" style="color:#394A82;">osobě</a>.`;
  } else if (pd && pd.notFound) {
    pdLine = 'Pipedrive: osoba s tímto e-mailem nebyla nalezena, odpověď je jen v tomto e-mailu a v archivu.';
  } else {
    pdLine = 'Pipedrive: odpověď se nepodařilo uložit, zkontrolujte prosím ručně.';
  }

  const answerHtml = escapeHtml(answer).replace(/\r?\n/g, '<br>');

  const html = toEntities(
    `<div style="display:none;max-height:0;overflow:hidden;">Odpověď zájemce ${escapeHtml(email)} po primer videu</div>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF9F5;padding:24px 0;"><tr><td align="center">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border-radius:8px;font-family:Montserrat,Arial,Helvetica,sans-serif;color:#30302E;font-size:16px;line-height:1.6;">` +
    `<tr><td style="padding:32px 32px 8px 32px;">` +
    `<p style="margin:0 0 24px 0;">Ahoj, toto je notifikace o odpovědi zájemce po zhlédnutí primer videa.</p>` +
    `<p style="margin:0 0 8px 0;font-weight:bold;color:#394A82;">Jeho e-mail</p>` +
    `<p style="margin:0 0 24px 0;"><a href="mailto:${escapeHtml(email)}" style="color:#394A82;">${escapeHtml(email)}</a></p>` +
    `<p style="margin:0 0 8px 0;font-weight:bold;color:#394A82;">Jeho odpověď na otázku: ${escapeHtml(QUESTION)}</p>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px 0;background:#F1F3F9;border-left:4px solid #394A82;border-radius:4px;"><tr><td style="padding:16px 20px;">${answerHtml}</td></tr></table>` +
    `<p style="margin:0 0 24px 0;font-size:14px;color:#6C757D;">${pdLine}<br>Odesláno: ${escapeHtml(when)}. Na tento e-mail můžete rovnou odpovědět, odpověď půjde zájemci.</p>` +
    `</td></tr>` +
    `<tr><td style="padding:16px 32px 24px 32px;font-size:12px;line-height:1.5;color:#6C757D;border-top:1px solid #E5E5E5;">Automatická notifikace z poznej.coachville.eu/video</td></tr>` +
    `</table></td></tr></table>`
  );

  const text =
    `Ahoj, toto je notifikace o odpovědi zájemce po zhlédnutí primer videa.\n\n` +
    `Jeho e-mail: ${email}\n\n` +
    `Jeho odpověď na otázku "${QUESTION}":\n${answer}\n\n` +
    `${pdLine.replace(/<[^>]+>/g, '')}\nOdesláno: ${when}`;

  return { subject, html, text };
}

async function sendResend({ email, answer, when, pd }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error('RESEND_API_KEY není nastavený');
  const to = (process.env.NOTIFY_TO ? process.env.NOTIFY_TO.split(',') : DEFAULT_TO)
    .map((s) => s.trim())
    .filter(Boolean);
  const from = process.env.NOTIFY_FROM || 'CoachVille notifikace <notifikace@coachville.eu>';
  const { subject, html, text } = buildEmail({ email, answer, when, pd });

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, reply_to: email, subject, html, text }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return { ok: true, id: (await res.json()).id };
}

// ---------- Handler ----------
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const body = await readBody(req);
  const email = String(body.email || '').trim().slice(0, 200);
  const answer = String(body.answer || '').trim().slice(0, 5000);
  const honeypot = String(body.website || '');

  // Bot vyplnil skryte pole: tvarime se uspesne, nic neposilame.
  if (honeypot) return res.status(200).json({ ok: true });

  if (!EMAIL_RE.test(email)) return res.status(400).json({ ok: false, error: 'Zadej prosím platný e-mail.' });
  if (answer.length < 3) return res.status(400).json({ ok: false, error: 'Napiš prosím svou odpověď.' });

  const now = new Date();
  const when = pragueTime(now);
  const meta = {
    videoSeconds: Number.isFinite(Number(body.videoSeconds)) ? Math.round(Number(body.videoSeconds)) : null,
    utm: typeof body.utm === 'object' && body.utm ? body.utm : {},
  };

  // GitHub a Pipedrive paralelne, Resend az potom (aby e-mail obsahoval odkaz na deal).
  const [gh, pdSettled] = await Promise.allSettled([
    saveGithub({ email, answer, now, meta }),
    savePipedrive({ email, answer, when }),
  ]);
  const pd = pdSettled.status === 'fulfilled' ? pdSettled.value : { ok: false, info: String(pdSettled.reason) };

  let mail;
  try {
    mail = await sendResend({ email, answer, when, pd });
  } catch (e) {
    mail = { ok: false, info: String(e) };
  }

  const ghResult = gh.status === 'fulfilled' ? gh.value : { ok: false, info: String(gh.reason) };
  console.log(JSON.stringify({ evt: 'primer-odpoved', email, mail, github: ghResult, pipedrive: pd }));

  // Uspech pro zajemce, kdyz odpoved neco ulozilo (e-mail, archiv nebo Pipedrive).
  if (mail.ok || ghResult.ok || pd.ok) return res.status(200).json({ ok: true });
  return res.status(500).json({ ok: false, error: 'Odeslání se nepovedlo, zkus to prosím za chvíli znovu.' });
};
