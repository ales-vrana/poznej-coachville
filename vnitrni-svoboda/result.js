(() => {
  const cueSeconds = 378.974; // Úvod výzvy v této verzi. Výslovný pokyn následuje v 6:24.854.
  const vimeoUrl = 'https://player.vimeo.com/video/1254949965?h=bf24705152&autopause=0&player_id=0&app_id=58479&playsinline=1';
  let api;
  function loadVimeo() {
    if (window.Vimeo?.Player) return Promise.resolve(window.Vimeo);
    if (!api) {
      api = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        const fail = () => {
          clearTimeout(timer);
          script.remove();
          reject(new Error('Vimeo Player SDK unavailable'));
        };
        const timer = setTimeout(fail, 12000);
        script.src = 'https://player.vimeo.com/api/player.js';
        script.async = true;
        script.onload = () => {
          clearTimeout(timer);
          if (window.Vimeo?.Player) resolve(window.Vimeo);
          else fail();
        };
        script.onerror = fail;
        document.head.append(script);
      }).catch(e => {api = undefined; throw e;});
    }
    return api;
  }

  window.mountQuizResult = (view, {score, problem, context, impact}) => {
    view.innerHTML = `
      <article class="result">
        <p class="eyebrow">Váš výsledek</p>
        <div class="score"><span class="score-caption">Intenzita stresu, obav a nechtěných myšlenek podle vašich odpovědí</span><span class="score-number"><strong>${score}</strong> / 100</span></div>
        <progress aria-label="Intenzita stresu, obav a nechtěných myšlenek podle vašich odpovědí" value="${score}" max="100"></progress>
        <details class="score-help"><summary>Co znamená skóre?</summary><p>Číslo vychází z toho, jak často jste v prvních pěti odpovědích uvedli jednotlivé situace za poslední dva týdny. Není to diagnóza ani srovnání s ostatními.</p></details>
        <section class="quiz-reading" aria-labelledby="quiz-reading-title">
          <h2 id="quiz-reading-title" tabindex="-1">Co vyšlo z vašich odpovědí</h2>
          <p><strong>${problem}</strong></p>
          ${context ? '<p>'+context+'</p>' : ''}
          ${impact ? '<p>'+impact+'</p>' : ''}
        </section>
        <h3 class="result-title">Co kdyby s tím šlo pohnout?</h3>
        <section class="video-section" aria-labelledby="video-title">
          <div class="video-heading">
            <div>
              <p class="video-intro" id="video-title">Přehrejte si toto video 8 minut a zjistěte, jestli je to řešení pro vás:</p>
              <p class="video-meta">8:30 · České titulky</p>
            </div>
            <a class="quiet video-read" href="#consult-summary-title">Raději čtu</a>
          </div>
          <div class="video-shell">
            <iframe class="video-frame" title="Metoda Vnitřní svobody: video s českými titulky" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
          </div>
          <section class="video-error" hidden>
            <p role="status">Pokud video nejde přehrát nebo se formulář neotevře, můžete pokračovat bez videa.</p>
            <button type="button" class="secondary" id="vimeo-form-fallback">Přejít k formuláři</button>
          </section>
        </section>
        <span class="visually-hidden" role="status" id="consult-announcement"></span>
        <section class="consultation" id="consult-panel" aria-labelledby="consult-title" hidden>
          <h3 id="consult-title" tabindex="-1">Získejte bezplatnou 30minutovou telefonickou nebo online konzultaci</h3>
          <p class="consult-intro">Naplánujeme termín bezplatné konzultace, která ukáže, jestli bude metoda účinná i pro vaši konkrétní situaci.</p>
        </section>
        <section class="consult-summary" aria-labelledby="consult-summary-title" hidden>
          <h3 id="consult-summary-title" tabindex="-1">Raději čtu</h3>

          <div class="read-block">
            <h4>Metoda může být pro vás, pokud:</h4>
            <ul class="read-benefits">
              <li><strong>Budíte se kvůli číslům.</strong> Počítáte, jestli vyjdou výplaty nebo co uděláte, když bude slabší celý kvartál.</li>
              <li><strong>Rozhovor skončil, ale v hlavě pokračuje.</strong> Přehráváte si, co jste měli klientovi nebo člověku z týmu říct jinak.</li>
              <li><strong>Máte volno, ale myšlenkami jste ve firmě.</strong> V práci si vyčítáte, že nejste s rodinou. Doma, že nepracujete.</li>
              <li><strong>Radost z výsledku dlouho nevydrží.</strong> Po velké zakázce už řešíte, co se může pokazit. Když věci jdou pomaleji, než chcete, cítíte frustraci.</li>
            </ul>
            <p>Možná znáte i napětí na hrudníku, sevřený žaludek nebo neklid, když si konečně sednete.</p>
          </div>

          <div class="read-block">
            <h4>Co by vám udělalo rozdíl?</h4>
            <ul class="read-benefits">
              <li>Cítit víc klidu, aby vás v podobné situaci obavy nepohltily a stejné scénáře se vracely méně často nebo s menší intenzitou.</li>
              <li>Být po večeři opravdu doma. Aby jedna špatná zpráva sebrala hodinu, ne celý víkend.</li>
              <li>Zase dokázat přemýšlet tvořivě, i když vás čeká těžké rozhodnutí.</li>
            </ul>
          </div>

          <div class="read-block">
            <h4>Jak pracuje Metoda Vnitřní svobody</h4>
            <p>V klidném rozhovoru si při koučování přehrajeme jeden okamžik, kdy se vám hlava rozjede. Všímáme si, co se děje v těle, jaké myšlenky se vracejí a kde jste se naučili být ve střehu. Pak si zkusíte prožít jinou reakci, která vám víc slouží dnes. Tomu ve videu říkám přepis vzorce.</p>
          </div>

          <div class="read-invite">
            <h4>30 minut zdarma, bez závazku</h4>
            <p>Stačí jedna konkrétní situace. Podíváme se na ni s odstupem a zjistíme, jestli pro vás má tenhle druh práce smysl. Pokud spíš potřebujete jiný typ pomoci, řeknu vám to rovnou.</p>
            <p class="read-next">Zadejte křestní jméno a telefon. Domluvíme konzultaci po telefonu nebo online.</p>
            <button type="button" class="secondary" id="consult-from-text" aria-controls="consult-panel" aria-expanded="false">Požádat o bezplatnou konzultaci</button>
          </div>

          <details class="read-more">
            <summary>Více o metodě Vnitřní svobody</summary>
            <p>Asi už víte, že neustálým přemýšlením se rizika nesnižují. Přesto vás neustále vyrušují nechtěné myšlenky. Nepomohly na to ani další informace, ani snaha „na to nemyslet“. Nepomůžou ani pokusy o zklidnění. Nemusíte to však brát jako neměnnou součást podnikání nebo života.</p>
            <p>Efektivní řešení existuje. Jmenuje se Metoda Vnitřní Svoboda. Jedná se o účinnou metodu, jejíž efekty se dostavují často už po prvním použití. Klienti cítí úlevu, méně stresu, větší klid, méně obav, schopnost odpočívat, výrazně méně nechtěných myšlenek, vyšší kreativitu. Účinky metody máme v CoachVille ověřené více než 20 lety s klienty z mnoha zemí.</p>
          </details>
        </section>
        <section class="coach" aria-labelledby="coach-title" hidden>
          <p class="eyebrow">Kdo vás provede</p>
          <h3 id="coach-title">S kým budete spolupracovat</h3>
          <div class="coach-card">
            <img class="coach-photo" src="/vnitrni-svoboda/assets/ales-vrana-320.webp" srcset="/vnitrni-svoboda/assets/ales-vrana-160.webp 160w, /vnitrni-svoboda/assets/ales-vrana-320.webp 320w" sizes="104px" width="104" height="104" loading="lazy" alt="Aleš Vrána">
            <div class="coach-info">
              <p class="coach-name">Aleš Vrána, MCC, MBA</p>
              <ul class="coach-facts">
                <li>ICF Master Certified Coach</li>
                <li>15 let praxe s majiteli firem</li>
                <li>Zakladatel CoachVille ČR a SK</li>
              </ul>
              <a class="coach-li" href="https://www.linkedin.com/in/alesvrana/" target="_blank" rel="noopener"><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>Profil na LinkedIn</a>
            </div>
          </div>
          <div class="coach-refs">
            <figure class="ref">
              <blockquote><p>S Alešem spolupracuji už delší dobu. Tím jak firma rychle rostla, pomohl mi objevit nové pohledy na věci a situace ve vedení Sonnentoru, které mi připadaly zdánlivě nepřekonatelné. Díky naší spolupráci mám více času a energie na to, abych se věnoval rozvoji firmy. <strong>Na začátku jsem byl hodně skeptický. Na slovo „koučování“ jsem měl opravdu averzi</strong> a také jsem si moc nedovedl představit spolupráci s někým mladším. Koučování mi připadlo nedostupné. Myslel jsem, že koučování je jen pro někoho z jiné planety např. pro sportovní a podnikatelské superstar a ne pro někoho, kdo vede obyčejnou bylinkovou firmu na jižní Moravě. Nejtěžší bylo pro mne to první rozhodnutí to prostě vyzkoušet. Dnes jsem za to vděčný. Aleš mi pomohl vnést jiný pohled a překonat řadu obtížných situací. Vedení firmy mě opravdu baví a růst i rozvoj firmy beru s pokorou jako dar a není jediným smyslem mého podnikání. Rád se stále učím a objevuji nové příležitosti. <strong>Investice do mého rozvoje se mi opravdu vrátila.</strong></p></blockquote>
              <figcaption><img class="ref-photo" src="/vnitrni-svoboda/assets/ref-josef-dvoracek.webp" width="52" height="52" loading="lazy" alt="Josef Dvořáček"><span class="ref-who"><b>Josef Dvořáček</b><span>CEO, SONNENTOR CZ</span></span></figcaption>
            </figure>
            <figure class="ref">
              <blockquote><p>Aleš je již 2 roky mým koučem a <strong>za tu dobu se nám společně podařilo moji realitní kancelář posunout na 1. místo v České republice se sítí Century 21.</strong> S Alešem najdeme pravidelně čas podívat se na moje podnikání i osobní život s nadhledem a většinou objevíme novou cestu, jak se posunout dopředu, jak hrát moji hru lépe… Aleš má neuvěřitelné zkušenosti a schopnost komunikovat se mnou tak, aby to rezonovalo s mojí filozofií a hodnotami. Myslím, že jsem výjimečně neposlušný a nedisciplinovaný hráč a to, že hrajeme s Alešem již 2 roky je myslím důkaz, že ví jak na to… Určitě bych Aleše doporučil zvlášť těm, kdo si myslí, že u nich to bude pro kouče skutečná výzva.</p></blockquote>
              <figcaption><img class="ref-photo" src="/vnitrni-svoboda/assets/ref-pavel-berka.webp" width="52" height="52" loading="lazy" alt="Pavel Berka"><span class="ref-who"><b>Pavel Berka</b><span>Lídr 29 makléřů a jedné z nejlepších kanceláří v Century 21</span></span></figcaption>
            </figure>
          </div>
        </section>
        <div class="video-tools" hidden><button type="button" class="quiet" id="result-mail">Poslat si odkaz e-mailem</button></div>
      </article>
      <div class="result-foot"><button type="button" class="secondary" id="edit">Upravit odpovědi</button><button type="button" class="quiet" id="again">Projít znovu</button></div>`;
    const q = s => view.querySelector(s);
    const video = q('.video-frame');
    const panel = q('.consultation');
    const errorPanel = q('.video-error');
    const announcement = q('#consult-announcement');
    const fromText = q('#consult-from-text');
    const readerLink = q('.video-read');
    let active = true;
    let player;
    video.src = vimeoUrl;
    const ROLES = [['owner-team','Podnikatel se zaměstnanci'],['owner-solo','Podnikatel bez zaměstnanců'],['manager','Zaměstnanec v manažerské roli'],['employee','Zaměstnanec'],['other','v jiné roli než výše uvedené']];
    const TEAMS = ['1–10','11–30','31–60','61–100','101–150','151–300','301–500','501 a více'];
    // Kontaktní formulář (v20 měl simulaci v sandboxovaném iframe; v provozu je stejný formulář přímo na stránce).
    function announceForm(via) {
      if (!active || !panel.hidden) return;
      const wrap = document.createElement('div');
      wrap.className = 'consult-form-wrap';
      wrap.innerHTML = `
        <form class="consult-form" id="lead" autocomplete="on">
          <label>Křestní jméno <input id="contact-name" name="name" type="text" maxlength="120" autocomplete="given-name" required></label>
          <label>Telefon <input id="contact-phone" name="phone" type="tel" inputmode="tel" maxlength="32" autocomplete="tel" required></label>
          <label class="full">Jsem:
            <select id="occupation" name="occupation" required>
              <option value="">Vyberte možnost</option>
              ${ROLES.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}
            </select></label>
          <label class="full" id="team-field" hidden>Kolik lidí vedete?
            <select id="team-size" name="team" disabled>
              <option value="">Vyberte možnost</option>
              ${TEAMS.map((t) => `<option>${t}</option>`).join('')}
            </select></label>
          <label class="hp" aria-hidden="true">Web <input name="web" tabindex="-1" autocomplete="off"></label>
          <button class="full primary" type="submit">Mám zájem o konzultaci</button>
          <p class="full consult-error" role="alert" hidden></p>
          <p class="full consult-privacy">Údaje použijeme jen k tomu, abychom vám zavolali a domluvili konzultaci.</p>
        </form>`;
      panel.append(wrap);
      panel.hidden=false;
      fromText.setAttribute('aria-expanded','true');
      fromText.hidden=true;
      announcement.textContent='Pod videem se zobrazil formulář pro konzultaci.';
      errorPanel.hidden=true;
      window.mvs?.step('form_open', {via: via || 'text'});
      const form = wrap.querySelector('form');
      const occupation = form.querySelector('#occupation');
      const team = form.querySelector('#team-size');
      const field = form.querySelector('#team-field');
      const err = form.querySelector('.consult-error');
      const btn = form.querySelector('button[type=submit]');
      const sync = () => {
        const show = occupation.value === 'owner-team';
        field.hidden = !show; team.disabled = !show; team.required = show;
        if (!show) team.value = '';
      };
      occupation.addEventListener('change', sync);
      form.addEventListener('input', () => window.mvs?.step('form_start'), {once: true});
      let sending = false;
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (sending) return;
        if (!form.reportValidity()) return;
        sending = true; btn.disabled = true; err.hidden = true;
        const old = btn.textContent; btn.textContent = 'Odesílám…';
        const eventId = 'mvs-' + (window.mvs?.vid() || 'x') + '-' + Date.now().toString(36);
        try {
          const res = await fetch('/vnitrni-svoboda/api/lead', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({
            vid: window.mvs?.vid(), utm: window.mvs?.utm(), internal: window.mvs?.internal(), eventId,
            name: form.elements.name.value, phone: form.elements.phone.value, occupation: occupation.value, team: team.value, web: form.elements.web.value,
          })});
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.ok) throw new Error(data.error || 'send');
          try { sessionStorage.setItem('mvs_lead', eventId); } catch {}
          location.href = '/vnitrni-svoboda/dekujeme';
        } catch (x) {
          sending = false; btn.disabled = false; btn.textContent = old;
          err.textContent = x && x.message === 'phone' ? 'Zkontrolujte prosím telefonní číslo.' :
            x && x.message === 'name' ? 'Zkontrolujte prosím křestní jméno.' :
            'Odeslání se nepodařilo. Vyplněné údaje zůstaly ve formuláři, zkuste to prosím znovu.';
          err.hidden = false;
        }
      });
    }
    const summary = q('.consult-summary');
    // Texty „Raději čtu“ se ukážou až po kliknutí na Raději čtu, při výzvě ve videu, nebo když video nejde přehrát.
    const coach = q('.coach');
    function showSummary() { if (summary.hidden) summary.hidden = false; if (coach && coach.hidden) coach.hidden = false; }
    function fail() {
      if (active && panel.hidden) { errorPanel.hidden=false; showSummary(); }
    }
    let playerWatch = setTimeout(fail, 14000);
    function openFromButton(via) {
      showSummary();
      announceForm(via);
      const title = q('#consult-title');
      title.focus({preventScroll:true});
      title.scrollIntoView({block:'start'});
    }
    fromText.onclick = () => openFromButton('text');
    q('#vimeo-form-fallback').onclick = () => openFromButton('fallback');
    readerLink.onclick = (event) => {
      event.preventDefault();
      window.mvs?.step('read_click');
      showSummary();
      const title = q('#consult-summary-title');
      title.focus({preventScroll:true});
      title.scrollIntoView({block:'start'});
    };
    let maxSec = 0, sentBucket = -1;
    function checkTime(data) {
      if (!Number.isFinite(data?.seconds)) return;
      // Měření dosledování: nejvyšší dosažená pozice, odesílá se po každých 10 % délky videa.
      if (data.seconds > maxSec) maxSec = data.seconds;
      const dur = Number.isFinite(data.duration) && data.duration > 0 ? data.duration : 509.683;
      const bucket = Math.floor(Math.min(1, maxSec / dur) * 10);
      if (bucket > sentBucket) { sentBucket = bucket; window.mvs?.track('video', {sec: Math.round(maxSec), dur: Math.round(dur)}); }
      if (data.seconds >= cueSeconds) {
        window.mvs?.step('cue');
        showSummary();
        if (active && panel.hidden) announceForm('video');
      }
    }
    function onPlay() { window.mvs?.step('video_play'); }
    loadVimeo().then((Vimeo) => {
      if (!active) return;
      player = new Vimeo.Player(video);
      player.on('timeupdate', checkTime);
      player.on('seeked', checkTime);
      player.on('ended', checkTime);
      player.on('play', onPlay);
      player.on('error', fail);
      return player.ready().then(() => {
        if (!active) return;
        clearTimeout(playerWatch);
        errorPanel.hidden=true;
      });
    }).catch(() => {
      clearTimeout(playerWatch);
      fail();
    });
    return () => {
      active=false;
      clearTimeout(playerWatch);
      if (player) {
        player.off('timeupdate', checkTime);
        player.off('seeked', checkTime);
        player.off('ended', checkTime);
        player.off('play', onPlay);
        player.off('error', fail);
        player.destroy().catch(() => {});
      }
    };
  };
})();
