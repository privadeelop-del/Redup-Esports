(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const STORAGE_KEY = 'redup_esports_site_v3';
  const pagesRoot = $('#sitePages');
  const panel = $('#adminPanel');
  const backdrop = $('#adminBackdrop');
  const imagePicker = $('#imagePicker');
  let editMode = false;
  let imageTarget = null;
  let currentPage = 'home';
  let saveTimer;

  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        const data = {
          html: pagesRoot.innerHTML,
          registrationUrl: $('#registrationUrl').value,
          pointableUrl: $('#pointableUrl').value,
          animations: $('#animationToggle').checked,
          speed: $('#animationSpeed').value,
          currentPage
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        const btn = $('#editModeBtn');
        if (btn) { btn.dataset.saved = 'yes'; }
      } catch (e) {
        alert('Your changes could not be saved. Uploaded images may be too large for this browser storage. Try a smaller image and export backups regularly.');
      }
    }, 250);
  }

  function applyLinks() {
    const reg = $('#registrationUrl').value.trim();
    const regLink = $('#registrationLink');
    const regPlaceholder = $('#registrationPlaceholder');
    if (reg) { regLink.href = reg; regLink.hidden = false; regPlaceholder.hidden = true; }
    else { regLink.hidden = true; regPlaceholder.hidden = false; }
    const point = $('#pointableUrl').value.trim();
    const pointArea = $('#pointableArea');
    if (point) { $('#pointableLink').href = point; pointArea.hidden = false; }
    else pointArea.hidden = true;
  }

  function showPage(id) {
    const target = $(`[data-page="${CSS.escape(id)}"]`, pagesRoot);
    if (!target) return;
    currentPage = id;
    $$('.page-section', pagesRoot).forEach(p => p.classList.toggle('active-page', p === target));
    $$('[data-page-link]').forEach(a => a.classList.toggle('active', a.dataset.pageLink === id));
    $('#pageSelect').value = id;
    history.replaceState(null, '', `#${id}`);
    $('.main-nav').classList.remove('open');
    $('.menu-toggle').setAttribute('aria-expanded', 'false');
    save();
  }

  function refreshPageSelect() {
    // Keep the navigation menu in sync with custom pages.
    const nav = $('.main-nav');
    $$('.main-nav [data-custom-link]').forEach(a => a.remove());
    $$('.page-section', pagesRoot).forEach(page => {
      if (['home','tournaments','rankings','teams','news','about'].includes(page.dataset.page)) return;
      const heading = page.querySelector('h1,h2')?.innerText.trim() || 'CUSTOM PAGE';
      const a = document.createElement('a'); a.href = `#${page.dataset.page}`; a.dataset.pageLink = page.dataset.page; a.dataset.customLink = 'true'; a.textContent = heading.toUpperCase();
      nav.append(a); a.addEventListener('click', e => { e.preventDefault(); showPage(page.dataset.page); });
    });
    const select = $('#pageSelect');
    const previous = currentPage;
    select.innerHTML = '';
    $$('.page-section', pagesRoot).forEach(page => {
      const option = document.createElement('option');
      option.value = page.dataset.page;
      option.textContent = page.querySelector('h1,h2')?.innerText.trim() || page.dataset.page.toUpperCase();
      select.append(option);
    });
    if ($(`[data-page="${CSS.escape(previous)}"]`, pagesRoot)) select.value = previous;
    else { currentPage = $('.page-section', pagesRoot)?.dataset.page || 'home'; select.value = currentPage; }
  }

  function setEditMode(on) {
    editMode = on;
    document.body.classList.toggle('edit-mode', on);
    $('#editModeBtn').textContent = on ? '✓ EDIT MODE ON — CLICK TEXT OR IMAGES' : 'TURN ON EDIT MODE';
    $$('#sitePages [data-editable="true"]').forEach(el => el.contentEditable = on ? 'true' : 'false');
    if (on) {
      $$('#sitePages h1,#sitePages h2,#sitePages h3,#sitePages p,#sitePages strong,#sitePages span,#sitePages small,#sitePages a,#sitePages .poster-title,#sitePages .poster-winner,#sitePages .poster-prize').forEach(el => {
        if (!el.closest('nav') && !el.closest('button') && !el.querySelector('input')) { el.contentEditable = 'true'; el.dataset.editable = 'true'; }
      });
    } else {
      $$('[contenteditable="true"]').forEach(el => { el.contentEditable = 'false'; });
    }
    save();
  }

  function openAdmin() { panel.classList.add('open'); backdrop.classList.add('open'); panel.setAttribute('aria-hidden','false'); refreshPageSelect(); }
  function closeAdmin() { panel.classList.remove('open'); backdrop.classList.remove('open'); panel.setAttribute('aria-hidden','true'); }

  // Restore saved content and settings.
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved) {
      if (saved.html) pagesRoot.innerHTML = saved.html;
      $('#registrationUrl').value = saved.registrationUrl || '';
      $('#pointableUrl').value = saved.pointableUrl || '';
      $('#animationToggle').checked = saved.animations !== false;
      $('#animationSpeed').value = saved.speed || 'normal';
      currentPage = saved.currentPage || location.hash.slice(1) || 'home';
    }
  } catch (e) { console.warn('Could not restore saved website content.', e); }

  $('#adminOpen').addEventListener('click', openAdmin);
  $('#adminFab').addEventListener('click', openAdmin);
  $('#adminClose').addEventListener('click', closeAdmin);
  backdrop.addEventListener('click', closeAdmin);
  $('#editModeBtn').addEventListener('click', () => setEditMode(!editMode));
  $('#pageSelect').addEventListener('change', e => showPage(e.target.value));
  $('.menu-toggle').addEventListener('click', () => {
    const open = $('.main-nav').classList.toggle('open');
    $('.menu-toggle').setAttribute('aria-expanded', String(open));
  });
  $$('[data-page-link]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); showPage(a.dataset.pageLink); }));
  $$('a[href^="#"]').filter(a => !a.hasAttribute('data-page-link')).forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    if ($(`[data-page="${CSS.escape(id)}"]`, pagesRoot)) { e.preventDefault(); showPage(id); }
  }));

  $('#saveLinksBtn').addEventListener('click', () => { applyLinks(); save(); alert('Links saved. Leave either field blank to remove its button.'); });
  $('#registrationUrl').addEventListener('change', () => { applyLinks(); save(); });
  $('#pointableUrl').addEventListener('change', () => { applyLinks(); save(); });
  $('#animationToggle').addEventListener('change', e => {
    document.body.classList.toggle('no-animations', !e.target.checked);
    save();
  });
  $('#animationSpeed').addEventListener('change', e => {
    document.body.classList.remove('speed-slow','speed-fast');
    if (e.target.value !== 'normal') document.body.classList.add(`speed-${e.target.value}`);
    save();
  });

  $('#addSectionBtn').addEventListener('click', () => {
    const heading = prompt('Enter the new section heading:');
    if (!heading || !heading.trim()) return;
    const id = `custom-${Date.now()}`;
    const section = document.createElement('section');
    section.className = 'page-section'; section.id = id; section.dataset.page = id;
    section.innerHTML = `<div class="page-intro"><span class="eyebrow">CUSTOM SECTION</span><h1></h1><p>Click this text in edit mode to change it.</p></div><div class="updates"><p>Start adding your content here. You can edit this text, add images, and customize the section.</p></div>`;
    section.querySelector('h1').textContent = heading.toUpperCase();
    pagesRoot.append(section); refreshPageSelect(); showPage(id); setEditMode(true); save();
  });

  $('#addContentBtn').addEventListener('click', () => {
    const page = $(`[data-page="${CSS.escape(currentPage)}"]`, pagesRoot);
    if (!page) return;
    const block = document.createElement('div'); block.className = 'admin-content-block';
    const heading = document.createElement('h2'); heading.textContent = 'NEW CONTENT HEADING';
    const paragraph = document.createElement('p'); paragraph.textContent = 'Click here in Edit Mode to write your content.';
    block.append(heading, paragraph); page.append(block);
    if (editMode) { heading.contentEditable = 'true'; paragraph.contentEditable = 'true'; heading.dataset.editable = 'true'; paragraph.dataset.editable = 'true'; }
    save();
  });
  $('#deleteSectionBtn').addEventListener('click', () => {
    const page = $(`[data-page="${CSS.escape(currentPage)}"]`, pagesRoot);
    if (!page) return;
    if (currentPage === 'home') { alert('The home page cannot be deleted. You can edit its content instead.'); return; }
    if (!confirm(`Delete the “${page.querySelector('h1,h2')?.innerText || currentPage}” page? This cannot be undone unless you have a backup.`)) return;
    page.remove(); currentPage = 'home'; refreshPageSelect(); showPage('home'); save();
  });

  // Image selection and replacement are handled by the content manager below.
  $('#addAdBtn').addEventListener('click', () => {
    let slots = $('#adSlots');
    if (!slots) { alert('Ad slots are currently on the Tournaments page.'); showPage('tournaments'); slots = $('#adSlots'); }
    const slot = document.createElement('div'); slot.className = 'sponsor-placeholder'; slot.textContent = 'NEW AD SLOT — CLICK TO ADD IMAGE';
    slots.append(slot); slot.addEventListener('click', () => { imageTarget = slot; $('#adUpload').click(); }); save();
  });
  $('#adUpload').addEventListener('change', () => {
    const file = $('#adUpload').files?.[0]; if (!file) return;
    const reader = new FileReader(); reader.onload = () => {
      let slot = imageTarget;
      if (!slot || !slot.classList.contains('sponsor-placeholder')) {
        slot = document.createElement('div'); slot.className = 'sponsor-placeholder'; $('#adSlots').append(slot);
      }
      slot.innerHTML = ''; const img = document.createElement('img'); img.src = reader.result; img.alt = 'Sponsor advertisement'; slot.append(img); slot.classList.add('ad-image-slot'); save(); imageTarget = null; $('#adUpload').value = '';
    }; reader.readAsDataURL(file);
  });

  $('#deleteAdBtn').addEventListener('click', () => {
    const slots = $('#adSlots'); const last = slots?.lastElementChild;
    if (!last) { alert('There are no ad slots to delete.'); return; }
    if (confirm('Delete the last sponsor/ad slot?')) { last.remove(); save(); }
  });

  // Ad images are also replaceable with a click in edit mode.
  pagesRoot.addEventListener('input', save);
  pagesRoot.addEventListener('blur', save, true);
  $('#exportBtn').addEventListener('click', () => {
    const data = { html: pagesRoot.innerHTML, registrationUrl: $('#registrationUrl').value, pointableUrl: $('#pointableUrl').value, animations: $('#animationToggle').checked, speed: $('#animationSpeed').value, currentPage };
    const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'redup-website-backup.json'; a.click(); URL.revokeObjectURL(url);
  });
  $('#importFile').addEventListener('change', () => {
    const file = $('#importFile').files?.[0]; if (!file) return;
    const reader = new FileReader(); reader.onload = () => {
      try { const data = JSON.parse(reader.result); if (!data.html) throw new Error('Invalid backup'); pagesRoot.innerHTML = data.html; $('#registrationUrl').value = data.registrationUrl || ''; $('#pointableUrl').value = data.pointableUrl || ''; $('#animationToggle').checked = data.animations !== false; $('#animationSpeed').value = data.speed || 'normal'; currentPage = data.currentPage || 'home'; applyLinks(); refreshPageSelect(); showPage(currentPage); save(); alert('Backup imported successfully.'); }
      catch(e) { alert('This backup file is not valid.'); }
    }; reader.readAsText(file); $('#importFile').value = '';
  });
  $('#resetBtn').addEventListener('click', () => { if (confirm('Reset all website edits, uploaded images, and settings in this browser? Export a backup first if needed.')) { localStorage.removeItem(STORAGE_KEY); location.reload(); } });

  document.body.classList.toggle('no-animations', !$('#animationToggle').checked);
  document.body.classList.add(`speed-${$('#animationSpeed').value}`);
  applyLinks(); refreshPageSelect();
  if (!$(`[data-page="${CSS.escape(currentPage)}"]`, pagesRoot)) currentPage = 'home';
  showPage(currentPage);

  // Spotify-style content manager: select a visible item, then edit, replace or remove it.
  let selectedElement = null;
  let heroSlides = [
    {headline:'SEASON 03', subtitle:'THE NEXT BATTLE BEGINS.', detail:'PUBG MOBILE • PAKISTAN'},
    {headline:'UPCOMING TOURNAMENT', subtitle:'A NEW SEASON. A NEW CHALLENGE.', detail:'REDUP ESPORTS • SEASON 3'},
    {headline:'READY TO COMPETE?', subtitle:'YOUR NEXT CHANCE TO RISE.', detail:'SEASON 3 ANNOUNCEMENTS SOON'}
  ];
  let heroSlideIndex = 0;
  let heroTimer = null;
  let heroInterval = 7;
  try {
    const hs = JSON.parse(localStorage.getItem('redup_hero_slides') || 'null');
    if (Array.isArray(hs) && hs.length) heroSlides = hs;
    heroInterval = Number(localStorage.getItem('redup_hero_interval') || 7);
  } catch (_) {}

  function selectElement(el) {
    if (!el || el.closest('#adminPanel') || el.closest('header') || el.closest('footer')) return;
    if (selectedElement) selectedElement.classList.remove('admin-selected');
    selectedElement = el;
    selectedElement.classList.add('admin-selected');
    const textBox = $('#selectedText');
    const isImage = el.tagName === 'IMG' || el.classList.contains('hero-art') || el.classList.contains('sponsor-placeholder');
    textBox.value = isImage ? '' : (el.innerText || el.textContent || '').trim();
    $('#selectionStatus').textContent = `${el.tagName.toLowerCase()} selected${isImage ? ' • image / visual' : ' • text / content'}`;
    $('#replaceSelectedImage').disabled = !isImage && !el.querySelector('img');
  }
  function applySelectedText() {
    if (!selectedElement) return alert('Select a text item on the website first.');
    if (selectedElement.tagName === 'IMG') return alert('This is an image. Use Replace Selected Image.');
    const value = $('#selectedText').value;
    selectedElement.textContent = value;
    save(); refreshPageSelect();
  }
  function replaceSelectedImage() {
    if (!selectedElement) return alert('Select an image or visual block first.');
    imageTarget = selectedElement;
    imagePicker.click();
  }
  $('#applySelectedText').addEventListener('click', applySelectedText);
  $('#replaceSelectedImage').addEventListener('click', replaceSelectedImage);
  $('#deleteSelected').addEventListener('click', () => {
    if (!selectedElement) return alert('Select an item on the website first.');
    const page = selectedElement.closest('.page-section');
    if (!page) return;
    if (selectedElement === page || selectedElement.classList.contains('hero')) return alert('This main layout cannot be deleted. You can remove its content blocks instead.');
    if (!confirm('Delete the selected item? This can be restored only from a backup.')) return;
    selectedElement.remove(); selectedElement = null; $('#selectedText').value = ''; $('#selectionStatus').textContent = 'Item deleted.'; save();
  });
  pagesRoot.addEventListener('click', e => {
    if (!editMode) return;
    const el = e.target.closest('img, article, .admin-content-block, .sponsor-placeholder, .hero-art, .home-quicklinks a, .upcoming-card, #seasonPlayerList tr, .about-band > *, .page-intro, .section-heading, .ranking-preview, .teams-preview');
    if (el) { e.preventDefault(); e.stopPropagation(); selectElement(el); }
    else if (e.target.closest('h1,h2,h3,p,strong,small,span,em')) {
      const txt = e.target.closest('h1,h2,h3,p,strong,small,span,em');
      if (txt && !txt.closest('.hero-art')) { e.preventDefault(); e.stopPropagation(); selectElement(txt); }
    }
  }, true);

  // Image replacement now supports IMG elements and CSS artwork blocks.
  const originalImagePicker = imagePicker;
  originalImagePicker.addEventListener('change', () => {
    const file = originalImagePicker.files?.[0]; if (!file || !imageTarget) return;
    if (!file.type.startsWith('image/')) return alert('Please choose an image file.');
    const reader = new FileReader();
    reader.onload = () => {
      const target = imageTarget;
      if (target.tagName === 'IMG') target.src = reader.result;
      else if (target.classList.contains('hero-art')) {
        let img = target.querySelector('.admin-hero-image');
        if (!img) { img = document.createElement('img'); img.className = 'admin-hero-image'; img.alt = 'Uploaded tournament artwork'; target.append(img); }
        img.src = reader.result;
      } else {
        target.style.backgroundImage = `linear-gradient(#0005,#0005),url("${reader.result}")`;
        target.style.backgroundSize = 'cover'; target.style.backgroundPosition = 'center';
      }
      save(); originalImagePicker.value = ''; imageTarget = null;
      if (selectedElement) $('#selectionStatus').textContent = 'Image replaced and saved in this browser.';
    };
    reader.readAsDataURL(file);
  });

  // Season 3 tabs and editable team/player lists.
  pagesRoot.addEventListener('click', e => {
    const tab = e.target.closest('[data-season-tab]');
    if (!tab) return;
    $$('.season-tab').forEach(b => b.classList.toggle('active', b === tab));
    $$('.season-panel').forEach(p => p.classList.toggle('active', p.id === tab.dataset.seasonTab));
  });
  $('#addTeamBtn').addEventListener('click', () => {
    const name = prompt('Team name:'); if (!name || !name.trim()) return;
    const captain = prompt('Captain / short detail (optional):') || 'Season 3 participant';
    const list = $('#seasonTeamList');
    if (list.querySelector('.season-empty')) list.innerHTML = '';
    const card = document.createElement('article'); card.className = 'season-team-card';
    const count = list.querySelectorAll('.season-team-card').length + 1;
    const n = document.createElement('span'); n.className='team-number'; n.textContent=`TEAM ${String(count).padStart(2,'0')}`;
    const h = document.createElement('h3'); h.textContent=name.trim();
    const d = document.createElement('p'); d.textContent=captain;
    card.append(n,h,d); list.append(card); save();
  });
  $('#addPlayerBtn').addEventListener('click', () => {
    const name = prompt('Player name / IGN:'); if (!name || !name.trim()) return;
    const team = prompt('Team name:') || 'TBA';
    const points = prompt('Points:', '0') || '0';
    const body = $('#seasonPlayerList');
    if (body.querySelector('.season-empty-cell')) body.innerHTML = '';
    const tr = document.createElement('tr');
    [String(body.querySelectorAll('tr').length+1), name.trim(), team.trim(), points.trim()].forEach(v => { const td=document.createElement('td'); td.textContent=v; tr.append(td); });
    body.append(tr); save();
  });
  $('#teamSearch').addEventListener('input', e => {
    const q = e.target.value.toLowerCase();
    $$('.season-team-card').forEach(card => card.hidden = !card.innerText.toLowerCase().includes(q));
  });

  // Rotating Season 3 hero slides; editable and persisted in this browser.
  function paintHeroSlide(index, animate=true) {
    if (!heroSlides.length) return;
    heroSlideIndex = (index + heroSlides.length) % heroSlides.length;
    const title = $('.hero-slide-title'), subtitle = $('.hero-slide-subtitle'), detail = $('.hero-slide-detail');
    [title,subtitle,detail].forEach(el => { if (animate) el.classList.add('changing'); });
    setTimeout(() => {
      const slide = heroSlides[heroSlideIndex];
      title.innerHTML = `<span>${(slide.headline || 'SEASON 03').split(' ').slice(0,-1).join(' ') || 'SEASON'}</span><b>${(slide.headline || 'SEASON 03').split(' ').slice(-1)[0]}</b>`;
      subtitle.textContent = slide.subtitle || '';
      detail.textContent = slide.detail || '';
      [title,subtitle,detail].forEach(el => el.classList.remove('changing'));
      const dots = $('#heroSlideDots'); dots.innerHTML = '';
      heroSlides.forEach((_,i) => { const b=document.createElement('button'); b.classList.toggle('active',i===heroSlideIndex); b.setAttribute('aria-label',`Show slide ${i+1}`); b.addEventListener('click',()=>{paintHeroSlide(i);restartHeroTimer();}); dots.append(b); });
      $('#slideHeadline').value = slide.headline || '';
      $('#slideSubtitle').value = slide.subtitle || '';
      $('#slideDetail').value = slide.detail || '';
    }, animate ? 180 : 0);
  }
  function restartHeroTimer() {
    clearInterval(heroTimer);
    if ($('#animationToggle').checked && heroSlides.length > 1) heroTimer = setInterval(() => paintHeroSlide(heroSlideIndex+1), heroInterval*1000);
  }
  function persistHero() { localStorage.setItem('redup_hero_slides', JSON.stringify(heroSlides)); localStorage.setItem('redup_hero_interval', String(heroInterval)); restartHeroTimer(); save(); }
  $('#saveHeroSlide').addEventListener('click', () => {
    heroSlides[heroSlideIndex] = {headline:$('#slideHeadline').value.trim() || 'SEASON 03', subtitle:$('#slideSubtitle').value.trim(), detail:$('#slideDetail').value.trim()};
    persistHero(); paintHeroSlide(heroSlideIndex,false); alert('Current homepage slide saved.');
  });
  $('#addHeroSlide').addEventListener('click', () => {
    heroSlides.push({headline:'NEW SLIDE',subtitle:'EDIT THIS ANNOUNCEMENT',detail:'REDUP ESPORTS • SEASON 3'}); persistHero(); paintHeroSlide(heroSlides.length-1,false);
  });
  $('#deleteHeroSlide').addEventListener('click', () => {
    if (heroSlides.length <= 1) return alert('Keep at least one homepage slide.');
    if (!confirm('Delete this homepage slide?')) return;
    heroSlides.splice(heroSlideIndex,1); heroSlideIndex=Math.max(0,heroSlideIndex-1); persistHero(); paintHeroSlide(heroSlideIndex,false);
  });
  $('#slideInterval').value = String(heroInterval);
  $('#slideInterval').addEventListener('change', e => { heroInterval=Number(e.target.value); persistHero(); });
  $('#slideImageUpload').addEventListener('change', e => {
    const file=e.target.files?.[0]; if(!file) return;
    const reader=new FileReader(); reader.onload=()=>{ const art=$('.hero-art'); let img=art.querySelector('.admin-hero-image'); if(!img){img=document.createElement('img');img.className='admin-hero-image';img.alt='Season 3 tournament character';art.append(img);} img.src=reader.result; save(); e.target.value=''; };
    reader.readAsDataURL(file);
  });
  $('#animationToggle').addEventListener('change', () => restartHeroTimer());
  paintHeroSlide(heroSlideIndex,false); restartHeroTimer();

})();
