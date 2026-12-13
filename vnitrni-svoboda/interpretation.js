(() => {
  const situations = [
    ['myšlenky na problém ve firmě i mimo práci','Práci už jste pro tu chvíli skončili. Přesto vám problém dál zabírá pozornost, i když s ním zrovna nic neuděláte.'],
    ['potíže usnout nebo znovu zabrat kvůli myšlenkám na práci','Je noc, ale místo spánku ještě v hlavě řešíte práci. Přitom na další krok může být čas až ráno.'],
    ['výčitky, že ve volnu nepracujete','Volno v kalendáři máte. Když ho ale provázejí výčitky, může být těžké si ho opravdu užít.'],
    ['přehrávání pracovního rozhovoru','Rozhovor už skončil, ale v hlavě běží dál. Další přehrání může zabrat čas, aniž by vám dalo něco nového pro příště.'],
    ['přemýšlení o tom, co by se mohlo pokazit','I ve chvíli, kdy nic akutního neřešíte, už věnujete pozornost tomu, co by se mohlo stát. Tak může být těžší užít si i den, kdy věci běží dobře.'],
  ];
  const themes = {
    A: ['těžká rozhodnutí bez člověka, s nímž je můžete probrat','nemuset být na těžká rozhodnutí sami'],
    B: ['pohotovost kvůli firmě a hlídání toho, co by mohl převzít někdo jiný','mít volno bez pohotovosti kvůli firmě'],
    C: ['obavy, že se vrátí problém z minulosti','reagovat na to, co se děje teď, bez čekání na návrat starého problému'],
    D: ['pochybnosti o vlastních rozhodnutích a schopnostech','udělat důležité rozhodnutí a stát si za ním'],
    E: ['málo prostoru všimnout si toho, co se povedlo, a mít chuť tvořit','mít při práci znovu chuť něco tvořit'],
  };
  const labels = {1:'Jednou nebo dvakrát',2:'Několikrát',4:'Skoro denně'};
  function build(answers) {
    if (!Array.isArray(answers) || answers.length!==10 ||
      !Array.from(answers).every((a,i)=>i<5?[0,1,2,4,'0','1','2','4'].includes(a):a==='none'||Object.hasOwn(themes,a))) return null;
    const scale=answers.slice(0,5).map(Number);
    const score=scale.reduce((a,b)=>a+b,0)*5, high=Math.max(...scale);
    const top=scale.map((n,i)=>n===high?i:-1).filter(i=>i>=0);
    const counts=Object.fromEntries(Object.keys(themes).map(k=>[k,0]));
    for (const v of answers.slice(5,9)) if(Object.hasOwn(themes,v)) counts[v]++;
    const lead=Math.max(...Object.values(counts));
    const leaders=Object.keys(themes).filter(k=>counts[k]===lead);
    const wish=Object.hasOwn(themes,answers[9])?answers[9]:null;
    const theme=lead>=2 && leaders.length===1 ? leaders[0] : null;
    const pick=theme ?? wish;
    let problem, impact='', context='';
    if(!high) {
      problem='V posledních dvou týdnech se podle vašich odpovědí neobjevila žádná z pěti situací, na které se ptá skóre.';
    } else {
      const shown=top.slice(0,2).map(i=>situations[i][0]).join(' a ');
      const remaining=top.length-2;
      const allFive=top.length===5 && high===4;
      problem=allFive?'Všech pět popsaných situací jste v posledních dvou týdnech zažívali skoro denně. Například '+shown+'.':
        labels[high]+' v posledních dvou týdnech: '+shown+
        (remaining>0?' (a stejně často ještě '+remaining+' další situace'+')':'')+'.';
      if(high>=2) impact=top.length===1?situations[top[0]][1]:
        'Každá z těch situací může přijít jindy. Když se ale pozornost takhle často vrací k práci, může být těžší mít chvíli opravdu pro sebe.';
    }
    if(theme && high>=2) context='V dalších odpovědích se opakovalo ještě jedno téma: '+themes[theme][0]+'.';
    else if(wish) context='Jako změnu, která by vám teď udělala největší rozdíl, jste vybrali: '+themes[wish][1]+'.';
    const solution=high<2 && !pick?
      'Pokud vás zajímá, jak při koučování s podobnými situacemi pracujeme, můžete se podívat na ukázku Metody Vnitřní svobody.' :
      'Při koučování metodou Vnitřní svobody se vracíme k jedné konkrétní chvíli. Podíváme se, co jste v ní chtěli ochránit, a nanečisto si vyzkoušíte jinou reakci.';
    return {score,problem,impact,context,solution,heading:high>=2?'Co kdyby s tím šlo pohnout?':'Jak s podobnou situací pracujeme'};
  }
  if(typeof module!=='undefined') module.exports={build};
  if(typeof window!=='undefined') window.buildQuizInterpretation=build;
})();
