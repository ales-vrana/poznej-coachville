const quizData = {"freq":["Ani jednou","Jednou nebo dvakrát","Několikrát","Skoro denně"],"questions":[["I mimo práci se mi myšlenky vracejí k problému ve firmě, přestože s ním v tu chvíli nemůžu nic udělat."],["V noci mi myšlenky na práci nedaly usnout nebo znovu usnout."],["Když jsem měl/a volno, vyčítal/a jsem si, že nepracuji."],["Přehrával/a jsem si rozhovor z práce a přemýšlel/a, co jsem měl/a říct nebo udělat jinak."],["I když se nic akutního nedělo, promýšlel/a jsem, co by se mohlo pokazit."],["Co se vám nejčastěji vrací do hlavy, když už nepracujete?","Rozhodnutí, které nemám s kým probrat a nemůžu v něm udělat chybu.","Obava, že se něco pokazí nebo něco nestihneme.","Obavy, že se vrátí problém, který už jsme řešili.","Myšlenky, jak mě vnímají lidé, na jejichž názoru mi záleží.","Pochybnosti, i když práce dopadla dobře."],["Co vám nejčastěji brání udělat další krok?","Nemám komu zavolat a mluvit o situaci tak, jak opravdu je.","Vím, že bych to měl/a předat, ale radši to pohlídám.","Posledně to dopadlo špatně, odkládám krok na později.","Pochybnost, jestli to zvládneme.","Zvládnu to, ale už mi to nepřináší radost, je to jen další vyřešený problém."],["Co vám nejčastěji vezme klid, i když den jinak běží dobře?","Objeví se další věc, kterou musím promyslet sám/sama.","Někdo z týmu napíše, že potřebuje něco probrat.","Přijde zpráva, která mi připomene dřívější průšvih.","Někdo zpochybní způsob, jakým jsem rozhodl/a.","Uzavřu jednu věc a hned se v hlavě rozjede další „co když“."],["Která věta vám zní nejpovědoměji?","„Na všechno jsem sám/sama a je to stres.“","„Když to nepohlídám, později se to pokazí.“","„Teď je klid. Ale jak dlouho vydrží?“","„Nevím, jestli to zvládnu.“","„Všechno je vlastně v pořádku. Tak proč z toho nemám radost?“"],["Co by vám teď přineslo největší užitek?","Nemuset být na každé těžké rozhodnutí sám/sama.","Mít volno, aniž bych byl/a ve střehu kvůli firmě.","Reagovat na to, co se děje teď, bez neustálého čekání na návrat starého problému.","Udělat důležité rozhodnutí a stát si za ním.","Mít při práci znovu chuť něco tvořit."]],"profiles":{"A":["Na těžká rozhodnutí jste často sami","O běžných věcech se dá mluvit s klienty i s lidmi kolem firmy. Ale komu řeknete, že u důležitého rozhodnutí sami nevíte, kudy dál? Když takový prostor chybí, jedno rozhodnutí se dokáže vracet dlouho po práci.","Vybavte si jedno rozhodnutí, které teď nosíte v hlavě. Co byste o něm řekli nahlas, kdybyste nemuseli mít hned odpověď?"],"B":["I ve volnu jste pro firmu v pohotovosti","Když se něco zadrhne, často to nakonec skončí u vás. Po čase stačí pomyslet na to, co by tým mohl potřebovat, a jste v hlavě zase v práci. I když vám zrovna nikdo nevolá.","Vybavte si poslední chvíli, kdy jste ve volnu začali řešit firmu. Co opravdu potřebovalo váš zásah hned a co by počkalo do chvíle, kdy jste si naplánovali návrat k práci?"],"C":["Firma se z problému dostala. Vy pořád čekáte, že se vrátí.","Problém je vyřešený. Pak přijde zpráva podobná té, kterou to minule začalo, a hlava už počítá, co všechno by se mohlo opakovat.","Vybavte si poslední takový moment. Co se v něm skutečně dělo a co jste čekali, protože to tak dopadlo minule?"],"D":["Po rozhodnutí přichází pochybnosti o sobě","Po těžkém rozhovoru si v hlavě nepřehráváte jen to, co zaznělo. Vracíte se i k otázce, jestli jste na svém místě obstáli a jestli by to někdo jiný nezvládl líp.","Vezměte si jeden takový rozhovor. Co byste příště udělali jinak a co z toho opravdu vypovídá o vašich schopnostech?"],"E":["Daří se. Radost se k tomu nějak nedostala.","Zakázka vyšla, čísla sedí, tým funguje. Výsledek ale sotva zaznamenáte a už je tu další „co když“.","Vybavte si jednu věc, která se vám v posledních týdnech povedla. Kolik prostoru jste jí dali, než jste přešli k tomu, co ještě není hotové?"]}};

function scoreQuiz(answers) {
  const scale = answers.slice(0,5).map(Number);
  const score = scale.reduce((a,b)=>a+b,0)*5;
  const votes = answers.slice(5,9).filter(x=>Object.hasOwn(quizData.profiles,x));
  const last = Object.hasOwn(quizData.profiles,answers[9]) ? answers[9] : null;
  if (!votes.length) return {score, type:last, topicOnly:true, daily:scale.includes(4)};
  const counts = votes.reduce((c,v)=>(c[v]=(c[v]||0)+1,c),{});
  const high = Math.max(...Object.values(counts));
  const tied = votes.filter(x=>counts[x]===high);
  return {score,type:tied.includes(last)?last:tied[0],topicOnly:false,daily:scale.includes(4)};
}
if (typeof module !== "undefined") module.exports={scoreQuiz,quizData};
if (typeof document !== "undefined") {
  const $ = (s)=>document.querySelector(s);
  const landing=$('#landing'), quiz=$('#experience'), view=$('#view');
  let i=0, answers=[], closeResult=()=>{};
  const orders = ["BDAEC","CBEAD","EACDB","DBECA","AECBD"];
  const escape = (x)=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function focusView(){const el=view.querySelector('h2');el.focus({preventScroll:true});window.scrollTo(0,0);}
  function home(){closeResult();quiz.hidden=true;landing.hidden=false;view.replaceChildren();$('#headline').setAttribute('tabindex','-1');$('#headline').focus({preventScroll:true});window.scrollTo(0,0);}
  function start(){closeResult();i=0;answers=[];landing.hidden=true;quiz.hidden=false;render();window.mvs?.step('quiz_start');}
  function render(){
    closeResult();
    const question=quizData.questions[i];
    const opts=i<5?quizData.freq.map((t,j)=>[[0,1,2,4][j].toString(),t]):[...orders[i-5]].map(key=>[key,question['ABCDE'.indexOf(key)+1]]).concat([['none','Nic z toho']]);
    view.innerHTML='<div class="quiz-top"><p>Otázka '+(i+1)+' z 10</p><button id="leave" type="button" class="quiet">Opustit kvíz</button></div><progress aria-label="Průběh kvízu" value="'+(i+1)+'" max="10"></progress><h2 class="question" id="question" tabindex="-1">'+escape(question[0])+'</h2><p class="explain">'+(i<5?'Jak často za poslední dva týdny?':'Vyberte jednu možnost.')+'</p><form id="qform"><fieldset class="choices" aria-labelledby="question">'+opts.map(([key,label])=>'<label><input type="radio" name="answer" value="'+key+'"'+(answers[i]===key?' checked':'')+'><span>'+escape(label)+'</span></label>').join('')+'</fieldset><div class="nav"><button type="button" id="back" class="secondary">Zpět</button><button type="submit" id="next" class="primary"'+(answers[i]===undefined?' disabled':'')+'>'+(i===9?'Zobrazit výsledek':'Pokračovat')+'</button></div></form>';
    $('#leave').onclick=home;
    $('#back').onclick=()=>{if(i>0){i--;render();}else home();};
    $('#qform').onchange=e=>{if(e.target.name==='answer'){answers[i]=e.target.value;$('#next').disabled=false;}};
    $('#qform').onsubmit=e=>{e.preventDefault();if(answers[i]===undefined)return;if(i<9){i++;render();}else result();};
    window.mvs?.track('quiz_q',{q:i+1,a:answers.slice(0,i)});
    focusView();
  }
  function result(){
    closeResult();
    const interpret=window.buildQuizInterpretation(answers);
    if(!interpret) return;
    closeResult=window.mountQuizResult(view,interpret);
    window.mvs?.step('quiz_done',{score:interpret.score,a:answers.slice(0,10)});
    $('#edit').onclick=()=>{i=9;render();};$('#again').onclick=start;
    $('#result-mail').onclick=()=>{
      $('#demo-title').textContent='Poslat si odkaz e-mailem';
      $('#demo-copy').textContent='Odesílání odkazu zatím není připojené. Ukázka žádný e-mail neposílá.';
      $('#demo-dialog').showModal();
    };
    focusView();
  }
  document.querySelectorAll('[data-start]').forEach(b=>b.addEventListener('click',start));
  // Měření landing page: návštěva, zapojení (10 s, posun nebo klik). Pixel PageView + MvsLanding.
  (function(){
    if(!window.mvs) return;
    window.mvs.loadPixel(); window.mvs.px('MvsLanding');
    window.mvs.track('lp_view');
    let done=false; const engage=how=>{if(done)return;done=true;window.mvs.track('lp_engaged',{how});};
    setTimeout(()=>engage('10s'),10000);
    addEventListener('scroll',()=>{if(scrollY>150)engage('scroll');},{passive:true});
    addEventListener('click',()=>engage('click'),{capture:true});
  })();
  if('IntersectionObserver' in window){const dock=$('.mobile-dock');new IntersectionObserver(es=>{dock.hidden=es[0].isIntersecting;},{threshold:.6}).observe($('.hero-action .primary'));}
}
