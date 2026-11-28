(()=>{
  'use strict';
  const STORAGE='pana-vineri-state-v2';
  const days=['Lun','Mar','Mie','Joi','Vin','Sâm','Dum','Lun','Mar','Mie','Joi','Vin'];
  const events=[
    {id:'concert',day:1,daysLeft:12,kicker:'Ziua 1 · mesaj de la un coleg',title:'Mai vii la concert?',copy:'Biletul costă 90 de lei. Prietenii cumpără azi, iar tu ai 200 de lei flexibili pentru cele 12 zile simulate.',detail:'Alegerea nu are un răspuns corect. Vezi ce bani rămân și ce beneficiu sau sacrificiu alegi.',choices:[{id:'buy',label:'Cumpăr biletul',cost:90,note:'−90 lei',benefit:'Mergi la concert în intervalul simulat.',sacrifice:'Rămân cu 90 lei mai puțin pentru alegeri ulterioare.'},{id:'nobuy',label:'Nu cumpăr biletul în cele 12 zile',cost:0,note:'0 lei în simulare',benefit:'Păstrezi 90 lei flexibili în scenariu.',sacrifice:'Renunți la concert în acest interval.'}]},
    {id:'subscription',day:4,daysLeft:9,kicker:'Ziua 4 · perioada gratuită se termină',title:'Păstrezi muzica fără reclame?',copy:'Abonamentul costă 39 de lei pe lună. Plata pare mică, dar se repetă automat.',detail:'În simulare se debitează o singură plată. Un an înseamnă 12 plăți egale, adică 468 lei.',choices:[{id:'keep',label:'Păstrez abonamentul',cost:39,note:'−39 lei',benefit:'Ai muzică fără reclame în perioada plătită.',sacrifice:'Scad banii flexibili disponibili acum.'},{id:'cancel',label:'Îl opresc acum',cost:0,note:'0 lei',benefit:'Păstrezi banii în simulare.',sacrifice:'Renunți la funcțiile plătite ale abonamentului.'}]},
    {id:'surprise',day:8,daysLeft:5,kicker:'Ziua 8 · apare ceva neplanificat',title:'Ți s-a stricat încărcătorul',copy:'Ai nevoie de telefon pentru drum și școală. Un încărcător nou costă 65 de lei, iar un coleg îți poate împrumuta unul până vineri.',detail:'Cheltuielile neprevăzute arată cât spațiu au lăsat alegerile anterioare.',choices:[{id:'replace',label:'Cumpăr unul nou',cost:65,note:'−65 lei',benefit:'Ai un încărcător propriu pentru telefon.',sacrifice:'Scad 65 lei din banii flexibili.'},{id:'borrow',label:'Împrumut până vineri',cost:0,note:'0 lei',benefit:'Păstrezi banii în intervalul simulat.',sacrifice:'Folosești un obiect care trebuie returnat.'}]}
  ];
  let state=load();
  const intro=document.querySelector('.intro');
  const game=document.querySelector('.game');
  const scene=document.getElementById('scene');
  const dialog=document.getElementById('reset-dialog');
  const finishDialog=document.getElementById('finish-dialog');
  const resetButton=document.getElementById('reset-open');
  const week=document.getElementById('week');
  const ticketStrip=document.getElementById('ticket-strip');

  function initialState(started=false){
    return {version:2,started,stage:0,choices:{},alternate:null,reflection:'',feedback:null};
  }
  function load(){
    try{
      const saved=JSON.parse(localStorage.getItem(STORAGE));
      if(saved?.version!==2||saved.started!==true)return initialState();
      const restored=initialState(true);
      for(const event of events.slice(0,saved.stage)){
        const option=saved.choices?.[event.id];
        if(!event.choices.some(choice=>choice.id===option))break;
        restored.choices[event.id]=option;
        restored.stage+=1;
      }
      if(saved.feedback&&restored.stage<events.length&&saved.feedback.eventId===events[restored.stage].id&&events[restored.stage].choices.some(choice=>choice.id===saved.feedback.choiceId)){
        restored.choices[saved.feedback.eventId]=saved.feedback.choiceId;
        restored.feedback=saved.feedback;
      }
      if(restored.stage===events.length){
        if(typeof saved.reflection==='string')restored.reflection=saved.reflection;
        const alternative=saved.alternate;
        const event=events.find(item=>item.id===alternative?.eventId);
        if(event&&restored.choices[event.id]===alternative.from&&alternative.from!==alternative.to&&event.choices.some(choice=>choice.id===alternative.to))restored.alternate=alternative;
      }
      return restored;
    }catch{return initialState()}
  }
  function save(){
    try{localStorage.setItem(STORAGE,JSON.stringify(state));return true}
    catch{return false}
  }
  function choiceFor(event,stateChoices=state.choices){const id=stateChoices[event.id];return event.choices.find(choice=>choice.id===id)}
  function totals(stateChoices=state.choices){
    const spent=events.reduce((sum,event)=>sum+(choiceFor(event,stateChoices)?.cost||0),0);
    return {spent,cash:270-spent,flex:200-spent};
  }
  function daysLeft(){return state.stage>=events.length?0:events[state.stage].daysLeft}
  function format(value){return new Intl.NumberFormat('ro-RO',{maximumFractionDigits:2}).format(value)+' lei'}
  function updateChrome(){
    const total=totals();
    document.getElementById('cash').textContent=format(total.cash);
    document.getElementById('flex').textContent=format(total.flex);
    const progress=state.stage<events.length?`Mai sunt ${daysLeft()} zile în scenariu.`:'Ai ajuns la finalul traseului.';
    document.getElementById('status-copy').textContent=progress+' Simulăm doar cei 200 lei flexibili; cei 70 lei pentru necesități sunt alocați separat.';
    const activeIndex=state.stage>=events.length?days.length-1:events[state.stage].day-1;
    ticketStrip.style.setProperty('--ticket-width',`${100*(days.length-activeIndex)/days.length}%`);
    week.querySelectorAll('.day').forEach(day=>day.remove());
    week.insertAdjacentHTML('beforeend',days.map((name,index)=>{
      const cls=index<activeIndex?'past':index===activeIndex?'now':'';
      return `<span class="day ${cls}"${index===activeIndex?' aria-current="step"':''}>${name}<br>${index+1}</span>`
    }).join(''));
  }
  function receipt(event){
    const total=totals();
    return `<aside><article class="receipt"><div class="paper-head"><strong>SITUAȚIA DE ACUM</strong><span>${event.daysLeft} ZILE</span></div><h3>Bonul traseului</h3><div class="receipt-row"><span>Banii de la început</span><strong>270 lei</strong></div><div class="receipt-row"><span>Alocați pentru necesități</span><strong>70 lei separat</strong></div><div class="receipt-row"><span>Cheltuit din flexibil</span><strong>${format(total.spent)}</strong></div><div class="receipt-result">${format(total.flex)}</div><p class="receipt-note">bani flexibili rămași în simulare</p></article><div class="tip"><strong>Reper de scenariu</strong><br>50 lei flexibili este un reper propus, nu o regulă universală. Poți argumenta orice alegere.</div></aside>`
  }
  function renderEvent(event){
    const total=totals();
    scene.innerHTML=`<div class="scene"><article class="decision"><div class="decision-budget" aria-label="Situația necesară alegerii"><div><span>Ziua</span><strong>${event.day} din 12</strong></div><div><span>Flexibili</span><strong>${format(total.flex)}</strong></div><div><span>Necesități</span><strong>70 lei separat</strong></div></div><p class="scene-day">${event.kicker}</p><h2 id="scene-title" tabindex="-1">${event.title}</h2><p class="decision-copy">${event.copy}</p><p class="detail">${event.detail}</p><div class="choices">${event.choices.map(choice=>`<button class="choice" type="button" data-event="${event.id}" data-choice="${choice.id}"><span>${choice.label}</span><span>${choice.note}</span></button>`).join('')}</div></article>${receipt(event)}</div>`;
  }
  function renderFeedback(event){
    const selected=choiceFor(event);
    const after=totals().flex;
    const before=after+selected.cost;
    const next=events[state.stage+1];
    const onward=next?`Continuă spre ziua ${next.day}`:'Vezi finalul';
    scene.innerHTML=`<section class="feedback" aria-live="polite"><p class="scene-day">Alegerea ta</p><h2 id="scene-title" tabindex="-1">${selected.label}</h2><p>${selected.benefit} ${selected.sacrifice}</p><p class="feedback-calculation">${format(before)} − ${format(selected.cost)} = ${format(after)}</p><p>Mai sunt ${event.daysLeft} zile relevante în scenariu. Cei 70 lei pentru necesități rămân alocați separat.</p><button type="button" class="continue" id="continue-choice">${onward}</button></section>`;
  }
  function historyCard(event){
    const selected=choiceFor(event);
    const disabled=state.alternate?'disabled':'';
    return `<article class="history-card"><small>Ziua ${event.day}</small><h3 id="history-${event.id}">${event.title}</h3><p>${selected.label}<br><strong>${selected.cost?`−${selected.cost} lei`:'0 lei'}</strong></p><button class="change" type="button" id="change-${event.id}" aria-labelledby="change-${event.id} history-${event.id}" data-change="${event.id}" ${disabled}>Schimbă alegerea</button></article>`
  }
  function renderFinal(){
    const original=totals();
    const concertOutcomes={buy:'Ai cumpărat biletul la concert în intervalul simulat.',nobuy:'Nu ai cumpărat biletul în cele 12 zile simulate și ai renunțat la concert în acest interval.'};
    const reserve=original.flex>=50?'Atins':`Sub reper cu ${format(50-original.flex)}`;
    const comparison=state.alternate?renderComparison(original):'';
    scene.innerHTML=`<div class="final"><section class="final-head"><p class="scene-day">Ziua 12 · vineri</p><h2 id="scene-title" tabindex="-1">Ai ajuns până vineri</h2><p>${concertOutcomes[state.choices.concert]} Cei 70 de lei pentru drum și mâncare au rămas alocați separat.</p><div class="result-grid"><div><span>Bani rămași</span><strong>${format(original.cash)}</strong></div><div><span>Bani flexibili rămași</span><strong>${format(original.flex)}</strong></div><div><span>Reper propus</span><strong>50 lei</strong></div><div><span>Reperul de 50 lei</span><strong>${reserve}</strong></div><div><span>Cheltuit pe alegeri</span><strong>${format(original.spent)}</strong></div></div></section><section><p class="eyebrow">Schimbă o singură alegere</p><div class="history">${events.map(historyCard).join('')}</div></section>${comparison}<section class="summary-panel"><h3>Bugetul tău flexibil</h3><p>Din cei 200 lei flexibili de la început:</p><div class="balance-track" role="img" aria-label="${format(original.spent)} cheltuiți și ${format(original.flex)} rămași"><span class="balance-spent" style="width:${original.spent/2}%"></span><span class="balance-left" style="width:${original.flex/2}%"></span></div><div class="summary-legend"><span>Cheltuit: <b>${format(original.spent)}</b></span><span>Rămas: <b>${format(original.flex)}</b></span></div><button class="reset" type="button" id="download-summary">Descarcă rezumatul</button></section><section class="reflection"><label for="reflection">Ce regulă ai folosi data viitoare?</label><textarea id="reflection" maxlength="240" placeholder="De exemplu: verific ce rămâne înainte de o cheltuială care nu este urgentă.">${escapeHtml(state.reflection)}</textarea><p class="terms">Regula se salvează numai în acest browser. Nu introduce nume, numere de telefon sau alte date personale.</p><button type="button" class="save" id="save-reflection">Salvează regula</button><span class="save-status" id="save-status" role="status"></span><p><button type="button" class="reset" id="finish-reset">Încheie și șterge pentru următorul elev</button></p></section></div>`;
  }
  function renderComparison(original){
    const event=events.find(item=>item.id===state.alternate.eventId);
    const originalChoice=event.choices.find(item=>item.id===state.alternate.from);
    const alternativeChoice=event.choices.find(item=>item.id===state.alternate.to);
    const changed={...state.choices,[event.id]:alternativeChoice.id};
    const alternative=totals(changed);
    const delta=alternative.flex-original.flex;
    return `<section class="compare" data-active="true" aria-labelledby="compare-title"><p class="scene-day">Comparație</p><h3 id="compare-title" tabindex="-1">O alegere, două trasee</h3><p>Ai schimbat „${originalChoice.label}” în „${alternativeChoice.label}”. Celelalte alegeri au rămas identice.</p><div class="compare-grid"><div class="route"><span>Traseul inițial</span><strong>${format(original.flex)}</strong><p><b>Beneficiu:</b> ${originalChoice.benefit}</p><p><b>Sacrificiu:</b> ${originalChoice.sacrifice}</p></div><div class="route alt"><span>Traseul schimbat</span><strong>${format(alternative.flex)}</strong><p>${delta>0?'+':''}${format(delta)} față de traseul inițial</p><p><b>Beneficiu:</b> ${alternativeChoice.benefit}</p><p><b>Sacrificiu:</b> ${alternativeChoice.sacrifice}</p></div></div></section>`
  }
  function escapeHtml(text){return String(text).replace(/[&<>'"]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]))}
  function render(moveFocus=false){
    document.getElementById('home-open').hidden=!state.started;
    resetButton.hidden=!state.started;
    document.getElementById('start').textContent=state.started?'Continuă simularea':'Începe cele 12 zile';
    document.getElementById('skip-content').href=state.started?'#joc':'#acasa';
    intro.dataset.hidden=String(state.started);
    game.dataset.active=String(state.started);
    if(!state.started)return;
    updateChrome();
    if(state.stage<events.length){
      if(state.feedback)renderFeedback(events[state.stage]);else renderEvent(events[state.stage]);
    }else renderFinal();
    if(moveFocus)document.getElementById('scene-title').focus();
  }
  function start(){
    if(!state.started)state=initialState(true);
    save();
    history.replaceState(null,'','#joc');
    render(true);
  }
  function choose(eventId,choiceId){
    const event=events[state.stage];
    if(state.feedback||!event||event.id!==eventId||!event.choices.some(choice=>choice.id===choiceId))return;
    const before=totals().flex;
    state.choices[eventId]=choiceId;
    state.feedback={eventId,choiceId,before};
    save();render(true);
  }
  function continueChoice(){
    if(!state.feedback||state.feedback.eventId!==events[state.stage]?.id)return;
    state.feedback=null;state.stage+=1;save();render(true);
  }
  function openChange(eventId){
    if(state.alternate)return;
    const event=events.find(item=>item.id===eventId);const from=state.choices[eventId];
    const options=event.choices.filter(choice=>choice.id!==from);
    scene.querySelectorAll('[data-change]').forEach(button=>button.disabled=true);
    const card=scene.querySelector(`[data-change="${eventId}"]`).closest('.history-card');
    const picker=document.createElement('div');
    picker.className='choices alternative-picker';
    picker.innerHTML=options.map(choice=>`<button type="button" class="choice" data-alternative="${choice.id}"><span>${choice.label}</span><span>${choice.note}</span></button>`).join('')+'<button type="button" class="cancel" id="cancel-alternative">Anulează schimbarea</button>';
    card.appendChild(picker);
    picker.querySelector('button').focus();
  }
  function cancelAlternative(){
    const picker=scene.querySelector('.alternative-picker');
    if(!picker)return;
    const trigger=picker.closest('.history-card').querySelector('[data-change]');
    picker.remove();
    scene.querySelectorAll('[data-change]').forEach(button=>button.disabled=false);
    trigger.focus();
  }
  function applyAlternative(choiceId){
    const picker=scene.querySelector('.alternative-picker');
    const eventId=picker?.closest('.history-card').querySelector('[data-change]').dataset.change;
    if(state.alternate||!eventId)return;
    state.alternate={eventId,from:state.choices[eventId],to:choiceId};
    save();
    picker.remove();
    scene.querySelector('.summary-panel').insertAdjacentHTML('beforebegin',renderComparison(totals()));
    document.getElementById('compare-title').focus();
  }
  document.getElementById('start').addEventListener('click',start);
  document.getElementById('guide-open').addEventListener('click',()=>document.getElementById('guide-dialog').showModal());
  document.getElementById('home-open').addEventListener('click',()=>{
    intro.dataset.hidden='false';game.dataset.active='false';document.getElementById('home-open').hidden=true;
    document.getElementById('skip-content').href='#acasa';history.replaceState(null,'','#acasa');document.getElementById('intro-title').focus();
  });
  function downloadSummary(){
    const t=totals();const lines=['PÂNĂ VINERI — Rezumatul simulării','Buget inițial: 270 lei','Necesități protejate: 70 lei','Cheltuit: '+format(t.spent),'Flexibili rămași: '+format(t.flex),'','Alegeri:'];
    for(const ev of events)lines.push('Ziua '+ev.day+': '+choiceFor(ev).label+' ('+format(choiceFor(ev).cost)+')');
    if(state.alternate){const alternative=totals({...state.choices,[state.alternate.eventId]:state.alternate.to});lines.push('','Traseu alternativ: '+format(alternative.flex)+' flexibili');}
    lines.push('','Rezultate dintr-un scenariu fictiv.');
    const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='pana-vineri-rezumat.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  document.getElementById('brand-link').addEventListener('click',event=>{
    event.preventDefault();
    document.getElementById(game.dataset.active==='true'?'game-title':'intro-title').focus();
  });
  resetButton.addEventListener('click',()=>{dialog.returnValue='';dialog.showModal()});
  dialog.addEventListener('close',()=>{
    if(dialog.returnValue==='confirm'){
      try{localStorage.removeItem(STORAGE)}catch{}
      state=initialState();
      history.replaceState(null,'','#acasa');
      render();
      document.getElementById('intro-title').focus();
    }else resetButton.focus();
  });
  finishDialog.addEventListener('close',()=>{
    if(finishDialog.returnValue==='confirm'){
      try{localStorage.removeItem(STORAGE)}catch{}
      state=initialState();history.replaceState(null,'','#acasa');render();document.getElementById('intro-title').focus();
    }
  });
  scene.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&event.target.closest('.alternative-picker'))cancelAlternative();
  });
  scene.addEventListener('click',event=>{
    const choice=event.target.closest('[data-event]');if(choice)choose(choice.dataset.event,choice.dataset.choice);
    if(event.target.id==='continue-choice')continueChoice();
    const change=event.target.closest('[data-change]');if(change)openChange(change.dataset.change);
    const alternative=event.target.closest('[data-alternative]');if(alternative)applyAlternative(alternative.dataset.alternative);
    if(event.target.id==='cancel-alternative')cancelAlternative();
    if(event.target.id==='save-reflection'){
      state.reflection=document.getElementById('reflection').value.trim();
      document.getElementById('save-status').textContent=save()?'Regula a fost salvată pe acest dispozitiv.':'Browserul nu permite salvarea regulii pe acest dispozitiv.';
    }
    if(event.target.id==='download-summary')downloadSummary();
    if(event.target.id==='finish-reset'){finishDialog.returnValue='';finishDialog.showModal();}
  });
  if(state.started)history.replaceState(null,'','#joc');
  render();
})();
