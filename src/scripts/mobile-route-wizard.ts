import { readRoutePoint } from './route-selection';

// The original selectors and route controller remain the single data source.
// Cards are a touch-friendly projection of the same CMS-backed options.
const panel = document.getElementById('routeBuilderPanel');
if (panel && document.body.classList.contains('pt-mobile-map')) {
  const mobile = window.matchMedia('(max-width:760px)');
  const trail = document.getElementById('rbTrailSelect') as HTMLSelectElement;
  const recreation = document.getElementById('rbRecreationSelect') as HTMLSelectElement;
  const search = document.getElementById('rbDestinationSearch') as HTMLInputElement;
  const list = document.getElementById('rbDestinationCards')!;
  const empty = document.getElementById('rbDestinationEmpty')!;
  const back = document.getElementById('rbWizardBack') as HTMLButtonElement;
  const next = document.getElementById('rbWizardNext') as HTMLButtonElement;
  const preview = document.getElementById('rbWizardMapPreview') as HTMLButtonElement;
  const returnToRoute = document.getElementById('rbWizardReturn') as HTMLButtonElement;
  const routeToggle = document.getElementById('routeBuilderToggle') as HTMLButtonElement;
  const selectedSummary = document.getElementById('rbWizardSelected')!;
  const gpsNote = document.getElementById('rbWizardGpsNote')!;
  const calc = document.getElementById('rbCalcBtn') as HTMLButtonElement;
  const origin = document.getElementById('rbSummaryOrigin')!;
  const destination = document.getElementById('rbSummaryDestination')!;
  const expand = document.getElementById('mobileRouteExpand') as HTMLButtonElement;
  const content = panel.querySelector<HTMLElement>('.rb-wizard-content')!;
  const destinationArea = document.getElementById('destinationAreaReview')!;
  const lat = document.getElementById('destinationLat') as HTMLInputElement;
  const lng = document.getElementById('destinationLng') as HTMLInputElement;
  let step = 1;
  let wasOpen = false;
  let mode = '';
  let listSignature = '';
  const kind = () => document.querySelector<HTMLInputElement>('input[name="rbDestinationKind"]:checked')?.value ?? 'trail';
  const currentSelect = () => kind() === 'trail' ? trail : recreation;
  const normalise = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('el-GR');
  const destinationReady = () => kind() === 'trail' ? Boolean(trail.value) : Boolean(readRoutePoint(lat.value, lng.value));
  const setFull = (full: boolean) => {
    panel.classList.toggle('pt-sheet-full', full);
    expand.setAttribute('aria-expanded', String(full));
    expand.setAttribute('aria-label', full ? 'Μικρότερο παράθυρο' : 'Πλήρης οθόνη');
    expand.textContent = full ? '⤡' : '⤢';
  };
  const renderCards = () => {
    if (!mobile.matches) return;
    const nextMode = kind();
    if (mode !== nextMode) { mode = nextMode; search.value = ''; listSignature = ''; }
    if (nextMode === 'custom') { list.replaceChildren(); listSignature = ''; empty.hidden = true; return; }
    const select = currentSelect();
    const q = normalise(search.value.trim());
    const options = Array.from(select.options).filter(option => option.value && normalise(option.text).includes(q));
    const signature = JSON.stringify([mode, q, options.map(option => [option.value, option.text])]);
    if (signature !== listSignature) {
      listSignature = signature;
      const template = document.getElementById(nextMode === 'trail' ? 'rbTrailCardIcon' : 'rbRecreationCardIcon') as HTMLTemplateElement;
      list.replaceChildren(...options.map(option => {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'rb-destination-card'; button.dataset.value = option.value;
        button.append(template.content.cloneNode(true));
        const text = document.createElement('span'); text.className = 'rb-destination-card-name'; text.textContent = option.text;
        const check = document.createElement('span'); check.className = 'rb-destination-check'; check.setAttribute('aria-hidden', 'true'); check.textContent = '✓';
        button.append(text,check);
        button.addEventListener('click', () => {
          select.value = option.value;
          select.dispatchEvent(new Event('change', {bubbles:true}));
          queueMicrotask(sync);
        });
        return button;
      }));
    }
    empty.hidden = options.length > 0;
    list.querySelectorAll<HTMLButtonElement>('.rb-destination-card').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.value === select.value)));
  };
  const sync = () => {
    if (!mobile.matches) return;
    renderCards();
    next.disabled = step === 2 && !destinationReady();
    back.disabled = step === 1;
    next.hidden = step === 3;
    next.textContent = step === 2 ? 'Έλεγχος διαδρομής ›' : 'Συνέχεια ›';
    const gps = document.getElementById('rbGpsBtn');
    gpsNote.hidden = Boolean(gps?.classList.contains('active'));
    const selectedOption = kind() !== 'custom' && currentSelect().selectedOptions[0]?.value ? currentSelect().selectedOptions[0].text : '';
    selectedSummary.hidden = !selectedOption;
    selectedSummary.textContent = selectedOption ? `Επιλεγμένο: ${selectedOption}` : '';
    origin.textContent = gps?.classList.contains('active') ? 'Η θέση μου · GPS ενεργό' : 'Η θέση μου (GPS)';
    destination.textContent = kind() === 'custom' ? (destinationReady() ? `Σημείο στον χάρτη · ${Number(lat.value).toFixed(5)}, ${Number(lng.value).toFixed(5)}` : 'Δεν έχει επιλεγεί') : (currentSelect().selectedOptions[0]?.value ? currentSelect().selectedOptions[0].text : 'Δεν έχει επιλεγεί');
    const start = document.getElementById('rbStartNavBtn');
    preview.hidden = !(start && !start.hidden);
  };
  const showStep = (value: number, focus = false) => {
    if (!mobile.matches) return;
    step = Math.max(1,Math.min(3,value));
    panel.dataset.wizardStep = String(step);
    panel.querySelectorAll<HTMLButtonElement>('.rb-wizard-progress button').forEach(button => {
      if (Number(button.dataset.rbGo) === step) button.setAttribute('aria-current','step'); else button.removeAttribute('aria-current');
    });
    content.scrollTop = 0;
    sync();
    if (focus) panel.querySelector<HTMLElement>(`[data-rb-step="${step}"] .rb-wizard-heading`)?.focus({preventScroll:true});
  };
  panel.querySelectorAll<HTMLButtonElement>('[data-rb-go]').forEach(button => button.addEventListener('click', () => showStep(Number(button.dataset.rbGo),true)));
  back.addEventListener('click', () => { if(step>1)showStep(step-1,true); });
  next.addEventListener('click', () => { if(step<3)showStep(step+1,true); });
  preview.addEventListener('click', () => {
    setFull(false);
    panel.classList.remove('open');
    routeToggle.classList.remove('open');
    routeToggle.setAttribute('aria-expanded','false');
    returnToRoute.hidden = false;
  });
  returnToRoute.addEventListener('click', () => { returnToRoute.hidden = true; routeToggle.click(); });
  ['trailMenuToggle','recreationMenuToggle','shelterBtn','sosButton','view3dBtn'].forEach(id => document.getElementById(id)?.addEventListener('click',() => {returnToRoute.hidden=true;}));
  document.addEventListener('panachaiko:navigation-start',()=>{returnToRoute.hidden=true;});
  search.addEventListener('input',renderCards);
  destinationArea.addEventListener('change',() => queueMicrotask(sync));
  [trail,recreation].forEach(select => new MutationObserver(sync).observe(select,{childList:true,subtree:true}));
  new MutationObserver(sync).observe(calc,{attributes:true,attributeFilter:['disabled','data-busy']});
  new MutationObserver(sync).observe(document.getElementById('rbGpsStatus')!,{childList:true,subtree:true,characterData:true});
  document.addEventListener('panachaiko:destination-clear',()=>{returnToRoute.hidden=true;queueMicrotask(sync);});
  document.addEventListener('panachaiko:route-preview',()=>queueMicrotask(()=>{showStep(3);sync();}));
  document.addEventListener('panachaiko:trail-selected',()=>queueMicrotask(sync));
  document.addEventListener('panachaiko:recreation-selected',()=>queueMicrotask(sync));
  document.addEventListener('panachaiko:navigation-exit',event=>queueMicrotask(()=>{
    if ((event as CustomEvent<{finish?:boolean}>).detail?.finish && mobile.matches) {
      search.value=''; listSignature=''; returnToRoute.hidden=true; showStep(1);
    } else sync();
  }));
  const updateOpen = () => {
    const open = panel.classList.contains('open');
    const active = mobile.matches;
    if (active) {
      panel.dataset.wizardActive = 'true';
      if(open && !wasOpen) { setFull(true); showStep(step); }
      if (open) {returnToRoute.hidden=true;expand.textContent=panel.classList.contains('pt-sheet-full')?'⤡':'⤢';sync();}
    } else { delete panel.dataset.wizardActive; setFull(false); returnToRoute.hidden=true; }
    wasOpen = open && active;
  };
  new MutationObserver(updateOpen).observe(panel,{attributes:true,attributeFilter:['class']});
  mobile.addEventListener('change',updateOpen);
  if (mobile.matches) showStep(1);
  updateOpen();
}
