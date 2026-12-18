// Mobile layout geometry follows the actual header and action bar, including safe areas.
if (document.body.classList.contains('pt-mobile-map')) {
  const toolbar = document.querySelector<HTMLElement>('.topbar-actions');
  const header = document.querySelector<HTMLElement>('.topbar');
  const mobile = window.matchMedia('(max-width:760px)');
  const measure = () => {
    if (!mobile.matches) return;
    if (header) document.body.style.setProperty('--pt-head-h', Math.ceil(header.getBoundingClientRect().height) + 'px');
    if (toolbar) document.body.style.setProperty('--pt-tools-h', Math.ceil(toolbar.getBoundingClientRect().height) + 'px');
  };
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(measure);
    if (toolbar) observer.observe(toolbar);
    if (header) observer.observe(header);
  }
  window.addEventListener('resize', measure);
  measure();

  const builder = document.getElementById('routeBuilderPanel');
  const expand = document.getElementById('mobileRouteExpand');
  if (expand && mobile.matches) expand.hidden = false;
  mobile.addEventListener('change',()=>{if(expand)expand.hidden=!mobile.matches;});
  const collapse = () => {
    builder?.classList.remove('pt-sheet-full');
    expand?.setAttribute('aria-expanded', 'false');
    expand?.setAttribute('aria-label', 'Πλήρης οθόνη');
  };
  expand?.addEventListener('click', () => {
    const full = builder?.classList.toggle('pt-sheet-full') ?? false;
    expand.setAttribute('aria-expanded', String(full));
    expand.setAttribute('aria-label', full ? 'Μικρότερο παράθυρο' : 'Πλήρης οθόνη');
  });
  document.getElementById('rbCloseBtn')?.addEventListener('click', collapse);
  if (builder) new MutationObserver(() => { if (!builder.classList.contains('open') && builder.classList.contains('pt-sheet-full')) collapse(); }).observe(builder, {attributes:true,attributeFilter:['class']});

  // Homepage links use the real controls; location and SOS never auto-activate.
  requestAnimationFrame(() => {
    const params = new URLSearchParams(location.search);
    const panel = params.get('panel');
    const toggles: Record<string,string> = {trails:'trailMenuToggle',recreation:'recreationMenuToggle',builder:'routeBuilderToggle',shelter:'shelterBtn'};
    if (panel && Object.hasOwn(toggles,panel)) document.getElementById(toggles[panel])?.click();
    if (panel === 'gps') document.getElementById('locateBtn')?.focus({preventScroll:true});
    if (panel === 'sos') document.getElementById('sosButton')?.focus({preventScroll:true});
    if (panel === 'layers') document.querySelector<HTMLButtonElement>('.basemap-toggle')?.click();
  });
}
