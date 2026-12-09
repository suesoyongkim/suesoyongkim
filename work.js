
(() => {
  const WORK_SHEET_ID = '1J101ShNCbs5lXFav9OyYh4chYQqdbP9SHMZEf4TE4GM';
  const WORK_SHEET_GID = '0';

  const SAMPLE_PROJECTS = [
    {
      title: 'Photography Project', type: 'Photography', year: '2026',
      captionKo: '프로젝트를 소개하는 한국어 설명을 이곳에 입력합니다. 작업의 맥락과 역할, 핵심 아이디어를 간결하게 적어주세요.',
      captionEn: 'Write your project description in English here. Explain the context, your role, and the central idea behind the work.',
      images: ['', '', ''], previewRatio: '3 / 4', order: 1, status: 'Published'
    },
    {
      title: 'Typography Project', type: 'Typography', year: '2025',
      captionKo: '프로젝트마다 이미지 개수와 설명의 길이를 자유롭게 설정할 수 있습니다.',
      captionEn: 'Each project can have a different number of images and its own caption length.',
      images: ['', ''], previewRatio: '4 / 3', order: 2, status: 'Published'
    },
    {
      title: 'Editorial Project', type: 'Art Direction, Editorial', year: '2025',
      captionKo: '이미지는 잘리지 않으며, 원본 비율이 그대로 유지됩니다.',
      captionEn: 'Images retain their original proportions and are never cropped.',
      images: ['', '', '', ''], previewRatio: '1 / 1', order: 3, status: 'Published'
    }
  ];

  const root = document.getElementById('work-list');
  const workSection = document.getElementById('page-work');
  if (!root || !workSection) return;
  let workView = 'image';
  let mobileDetailOpening = false;
  let selectedType = 'all';
  let currentCVPanel = null;
  let currentCVListButton = null;
  let currentCVImageButton = null;
  let currentProjectPanel = null;
  let cvThumbnailURL = '';
  let cvSubtitle = '';
  let cvYear = '';
  function cvPlaceholder() {
    const placeholder = el('div', 'work-tile-placeholder', 'CV');
    placeholder.style.aspectRatio = '1 / 1';
    return placeholder;
  }
  function updateCVThumbnail() {
    const wrap = root.querySelector('.work-cv-image-tile .work-tile-image');
    if (!wrap) return;
    wrap.replaceChildren();
    const src = imageURL(cvThumbnailURL);
    if (!src) {
      wrap.append(cvPlaceholder());
      scheduleMeasure();
      return;
    }
    const img = el('img');
    img.src = src;
    img.alt = 'CV thumbnail';
    img.loading = 'eager';
    img.decoding = 'async';
    img.addEventListener('load', scheduleMeasure, {once:true});
    img.addEventListener('error', () => {
      img.replaceWith(cvPlaceholder());
      scheduleMeasure();
    }, {once:true});
    wrap.append(img);
  }
  function updateCVSubtitle() {
    const imageText = root.querySelector('.work-cv-image-tile .work-tile-type');
    if (imageText) {
      imageText.textContent = cvSubtitle;
      imageText.style.display = cvSubtitle ? '' : 'none';
    }
    const listText = root.querySelector('.work-cv-toggle .work-index-type');
    if (listText) listText.textContent = cvSubtitle;
  }
  function updateCVYear() {
    const imageHeading = root.querySelector('.work-cv-image-tile .work-tile-heading');
    if (imageHeading) {
      let yearLabel = imageHeading.querySelector('.work-tile-year');
      if (cvYear && !yearLabel) {
        yearLabel = el('span', 'work-tile-year');
        imageHeading.append(yearLabel);
      }
      if (yearLabel) {
        yearLabel.textContent = cvYear;
        yearLabel.hidden = !cvYear;
      }
    }
    const listYear = root.querySelector('.work-cv-toggle .work-index-year');
    if (listYear) listYear.textContent = cvYear;
  }
  document.addEventListener('portfolio-cv-thumbnail', event => {
    cvThumbnailURL = String(event.detail?.url || '').trim();
    cvSubtitle = String(event.detail?.subtitle || '').trim();
    cvYear = String(event.detail?.year || '').trim();
    updateCVThumbnail();
    updateCVSubtitle();
    updateCVYear();
  });
  document.addEventListener('portfolio-cv-year', event => {
    cvYear = String(event.detail?.year || '').trim();
    updateCVYear();
  });
  function placeCVPanel() {
    if (!currentCVPanel) return;
    if (root.firstElementChild !== currentCVPanel) root.prepend(currentCVPanel);
  }
  const pads = n => String(n).padStart(2, '0');
  const el = (tag, className = '', value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  };

  const viewSwitch = el('div', 'work-view-switch');
  viewSwitch.setAttribute('role','group');
  viewSwitch.setAttribute('aria-label','Work display mode');
  const imageViewButton = el('button', 'work-view-option', 'IMAGE');
  const listViewButton = el('button', 'work-view-option', 'LIST');
  for (const button of [imageViewButton, listViewButton]) button.type = 'button';
  const displayModes = el('div', 'work-display-options');
  displayModes.append(imageViewButton, el('span', 'work-view-separator', '/'), listViewButton);
  const typeSwitch = el('div', 'work-type-switch');
  typeSwitch.setAttribute('role', 'group');
  typeSwitch.setAttribute('aria-label', 'Filter projects by type');
  viewSwitch.append(displayModes, el('span', 'work-view-separator work-type-join', '/'), typeSwitch);
  workSection.append(viewSwitch);

  const canonicalType = value => {
    const normalized = String(value || '').trim().replace(/\s+/g, ' ');
    return /^(?:web design|development|web design\s*(?:&|\+)\s*development)$/i.test(normalized)
      ? 'Web Design & Development' : normalized;
  };
  const splitProjectTypes = raw => String(raw || '').split(/\s*(?:[,，;\n]|\s+\/\s+)\s*/)
    .map(canonicalType).filter(Boolean);
  const typeKey = value => canonicalType(value).toLocaleLowerCase();
  const displayProjectType = raw => [...new Map(splitProjectTypes(raw)
    .map(type => [typeKey(type), type])).values()].join(', ');
  let preferredTypeOrder = [];
  let filteredProjectTypes = [];
  let typeButtons = [];
  function applyTypeFilter() {
    root.querySelectorAll('[data-project-index]').forEach(node => {
      const index = Number(node.dataset.projectIndex);
      node.hidden = selectedType !== 'all' &&
        !filteredProjectTypes[index]?.has(selectedType);
    });
    for (const {button, key} of typeButtons) {
      button.setAttribute('aria-pressed', String(selectedType === key));
    }
    scheduleMeasure();
  }
  function updateTypeFilters(projects) {
    const labels = new Map();
    filteredProjectTypes = projects.map(project => {
      const keys = new Set();
      for (const type of splitProjectTypes(project.type)) {
        const key = typeKey(type);
        if (!key) continue;
        keys.add(key);
        if (!labels.has(key)) labels.set(key, type);
      }
      return keys;
    });
    if (selectedType !== 'all' && !labels.has(selectedType)) selectedType = 'all';
    const rank = new Map(preferredTypeOrder.map((key, index) => [key, index]));
    const sortedLabels = [...labels].sort(([keyA], [keyB]) => {
      const rankA = rank.get(keyA);
      const rankB = rank.get(keyB);
      if (rankA === undefined) return rankB === undefined ? 0 : 1;
      if (rankB === undefined) return -1;
      return rankA - rankB;
    });
    typeSwitch.replaceChildren();
    typeButtons = [];
    for (const [key, label] of [['all', 'ALL'], ...sortedLabels]) {
      if (typeButtons.length) typeSwitch.append(el('span', 'work-view-separator', '/'));
      const button = el('button', 'work-view-option work-type-option', String(label).toUpperCase());
      button.type = 'button';
      button.addEventListener('click', () => {
        selectedType = key;
        currentProjectPanel?.dispatchEvent(new Event('portfolio-filter-projects'));
        applyTypeFilter();
      });
      typeSwitch.append(button);
      typeButtons.push({button, key});
    }
    applyTypeFilter();
  }

  function showView(mode) {
    if (mode !== 'image' && mode !== 'list') return;
    if (mode !== workView) currentProjectPanel?.dispatchEvent(new Event('portfolio-close-project'));
    workView = mode;
    root.dataset.workView = mode;
    const grid = root.querySelector('.work-grid');
    const index = root.querySelector('.work-index');
    if (grid) grid.hidden = mode !== 'image';
    if (index) index.hidden = mode !== 'list';
    placeCVPanel();
    imageViewButton.setAttribute('aria-pressed', String(mode === 'image'));
    listViewButton.setAttribute('aria-pressed', String(mode === 'list'));
    if (mode === 'image') requestAnimationFrame(scheduleMeasure);
    updateViewSwitchVisibility();
  }
  imageViewButton.addEventListener('click', () => showView('image'));
  listViewButton.addEventListener('click', () => showView('list'));
  function updateViewSwitchVisibility() {
    const rect = workSection.getBoundingClientRect();
    const h = window.innerHeight;
    const inWork = rect.top < h * .70 && rect.bottom > h * .30;
    const openDetail = root.querySelector('.work-project-panel:not([hidden])');
    const collection = root.querySelector(workView === 'image' ? '.work-grid' : '.work-index');
    const collectionRect = collection && !collection.hidden ? collection.getBoundingClientRect() : null;
    const collectionInView = !!collectionRect && collectionRect.top <= h * .60
      && collectionRect.bottom > h * .15;
    const expandedCV = !!root.querySelector('.work-cv-panel:not([hidden])');
    const hideOnMobile = window.matchMedia('(max-width:650px)').matches
      && (mobileDetailOpening || ((!!openDetail || expandedCV) && !collectionInView));
    viewSwitch.classList.toggle('is-visible', !hideOnMobile && inWork && (!openDetail || collectionInView));
  }
  window.addEventListener('scroll', updateViewSwitchVisibility, {passive:true});
  window.addEventListener('resize', updateViewSwitchVisibility, {passive:true});
  const cell = v => {
    if (!v) return '';
    return String(v.f !== undefined && v.f !== null && String(v.f) !== '' ? v.f : (v.v ?? '')).trim();
  };
  const imageSources = raw => {
    const value = String(raw || '').trim().replace(/^<|>$/g, '').replace(/^['"]|['"]$/g, '');
    if (!value) return [];
    try {
      const url = new URL(value, window.location.href);
      if (!['https:', 'http:', 'file:'].includes(url.protocol)) return [];
      const host = url.hostname.toLowerCase();
      if (host === 'drive.google.com' || host === 'docs.google.com') {
        const fileId = url.pathname.match(/\/(?:file\/d|d)\/([a-zA-Z0-9_-]+)/)?.[1]
          || url.searchParams.get('id');
        if (fileId && /^[a-zA-Z0-9_-]+$/.test(fileId)) {
          const id = encodeURIComponent(fileId);
          const animated = url.hash.toLowerCase().replace(/^#/, '') === 'gif'
            || url.searchParams.get('type')?.toLowerCase() === 'gif'
            || /\.gif(?:$|[?#])/i.test(value);
          if (animated) {
            return [
              `https://lh3.googleusercontent.com/d/${id}`,
              `https://drive.google.com/uc?export=view&id=${id}`,
              `https://drive.google.com/thumbnail?id=${id}&sz=w2000`
            ];
          }
          return [
            `https://drive.google.com/thumbnail?id=${id}&sz=w2000`,
            `https://lh3.googleusercontent.com/d/${id}`,
            `https://drive.google.com/uc?export=view&id=${id}`
          ];
        }
      }
      if (host === 'www.dropbox.com' || host === 'dropbox.com') {
        url.searchParams.delete('dl');
        url.searchParams.set('raw', '1');
      }
      return [url.href];
    } catch (_) { return []; }
  };
  const imageURL = src => imageSources(src)[0] || '';
  function loadWorkImage(img, raw, onFailure) {
    const sources = imageSources(raw);
    if (!sources.length) return false;
    let attempt = 0;
    img.addEventListener('error', () => {
      attempt += 1;
      if (attempt < sources.length) {
        img.src = sources[attempt];
      } else {
        console.warn('WORK image could not load. Check URL and public image permissions:', raw);
        onFailure?.();
      }
    });
    img.src = sources[0];
    return true;
  }
  const imageURLs = raw => {
    const text = String(raw || '').trim();
    if (!text) return [];
    const urls = text.match(/https?:\/\/[^\s|<>]+/g);
    if (urls?.length) return urls.map(value => value.replace(/[;,]+$/, ''));
    return text.split(/\r?\n|\s*\|\s*/).map(value => value.trim()).filter(Boolean);
  };
  function externalProjectLinks(urlsRaw) {
    const urls = String(urlsRaw || '').split(/\r?\n|\s*\|\s*/).map(s=>s.trim()).filter(Boolean);
    return urls.map(raw => {
      let value = raw.replace(/^<|>$/g, '').trim();
      const markdownLink = value.match(/^\[[^\]]+\]\((https?:\/\/[^)]+)\)$/i);
      if (markdownLink) value = markdownLink[1];
      if (/^(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:[\/:?#]|$)/i.test(value) && !/^https?:\/\//i.test(value)) {
        value = `https://${value}`;
      }
      try {
        const url = new URL(value);
        return ['https:', 'http:'].includes(url.protocol) && url.hostname.includes('.') ? {url:url.href} : null;
      } catch (_) { return null; }
    }).filter(Boolean);
  }
  const parseOrder = raw => {
    const value = String(raw ?? '').trim();
    if (!value) return null;
    const num = Number(value);
    return Number.isFinite(num) && num >= 0 ? num : null;
  };
  const isPublished = project => /^(published|공개)$/i.test((project.status || '').trim());
  function sortProjects(projects) {
    return projects.map((p,i)=>({...p, originalRow:i})).filter(isPublished)
      .sort((a,b)=>{
        if (a.order === null || a.order === undefined) return b.order === null || b.order === undefined ? a.originalRow-b.originalRow : 1;
        if (b.order === null || b.order === undefined) return -1;
        return a.order-b.order || a.originalRow-b.originalRow;
      });
  }
  function fromSheet(row) {
    const c = row?.c || [];
    return {
      order: parseOrder(cell(c[0])), status: cell(c[1]),
      title: cell(c[2]), type: displayProjectType(cell(c[3])), year: cell(c[4]),
      client: cell(c[5]),
      shortDescription: cell(c[6]),
      captionKo: cell(c[7]), captionEn: cell(c[8]),
      images: imageURLs(cell(c[10])), cover: cell(c[9]),
      externalLinks: externalProjectLinks(cell(c[11]))
    };
  }

  const lightbox = el('dialog','work-photo-lightbox');
  lightbox.setAttribute('aria-label','Enlarged project image');
  const lightboxInside = el('div','work-photo-lightbox-content');
  const lightboxClose = el('button','work-photo-lightbox-close','CLOSE');
  lightboxClose.type = 'button';
  lightboxClose.setAttribute('aria-label','Close enlarged image');
  let lightboxImage = el('img','work-photo-lightbox-image');
  lightboxImage.alt = '';
  lightboxInside.append(lightboxClose,lightboxImage);
  lightbox.append(lightboxInside);
  document.body.append(lightbox);
  let photoReturnFocus = null;
  let openPhotoSources = [];
  let openPhotoTitle = '';
  let openPhotoIndex = 0;
  lightboxClose.addEventListener('click',()=>lightbox.close());
  lightbox.addEventListener('click',event=>{
    if(event.target===lightbox || event.target===lightboxInside || event.target===lightboxImage) lightbox.close();
  });
  lightbox.addEventListener('close',()=>{
    lightboxImage.removeAttribute('src');
    openPhotoSources = [];
    openPhotoTitle = '';
    openPhotoIndex = 0;
    photoReturnFocus?.focus({preventScroll:true});
    photoReturnFocus = null;
  });

  function showLightboxPhoto(index) {
    if (!openPhotoSources.length) return;
    openPhotoIndex = (index + openPhotoSources.length) % openPhotoSources.length;
    const raw = openPhotoSources[openPhotoIndex];
    const nextImage=el('img','work-photo-lightbox-image');
    lightboxImage.replaceWith(nextImage);
    lightboxImage=nextImage;
    lightboxImage.alt=`${openPhotoTitle || 'Project'} — image ${openPhotoIndex+1} enlarged`;
    loadWorkImage(nextImage,raw,()=>{
      nextImage.removeAttribute('src');
      nextImage.alt='Image unavailable';
    });
  }
  lightbox.addEventListener('keydown',event=>{
    if(!lightbox.open || event.altKey || event.ctrlKey || event.metaKey) return;
    if(event.key==='ArrowLeft' || event.key==='ArrowRight') {
      event.preventDefault();
      if(openPhotoSources.length>1) {
        showLightboxPhoto(openPhotoIndex + (event.key==='ArrowRight' ? 1 : -1));
      }
    }
  });
  function enlargeProjectImage(raw,title,index,trigger,photos) {
    photoReturnFocus=trigger;
    openPhotoSources=Array.isArray(photos)&&photos.length ? photos.slice() : [raw];
    openPhotoTitle=title;
    showLightboxPhoto(index);
    if(!lightbox.open) lightbox.showModal();
    lightboxClose.focus({preventScroll:true});
  }

  function makeProjectDetail(panel, project, index, total) {
    panel.replaceChildren();
    panel.setAttribute('aria-label', `${project.title || 'Project'} details`);

    const header = el('div','work-inline-header');
    const info = el('div','work-inline-heading');
    const heading = el('div','work-inline-title-row');
    heading.append(el('h2','work-inline-title',project.title || 'Untitled Project'));
    info.append(heading);
    const facts = el('div','work-inline-facts');
    if (project.type) facts.append(el('span','work-inline-fact',project.type));
    if (project.client) facts.append(el('span','work-inline-fact',project.client));
    if (project.year) facts.append(el('span','work-inline-fact',project.year));
    info.append(facts);

    header.append(info);

    const content = el('div','work-inline-scroll');
    const descriptions = [
      {text:project.captionKo?.trim(), lang:'ko'},
      {text:project.captionEn?.trim(), lang:'en'}
    ].filter(item=>item.text);
    if (descriptions.length) {
      const copy=el('div','work-inline-description');
      for (const item of descriptions) {
        const paragraph=el('p','work-inline-description-text',item.text);
        paragraph.lang=item.lang;
        copy.append(paragraph);
      }
      content.append(copy);
    }

    if (project.externalLinks?.length) {
      const links=el('div','work-inline-external-links');
      links.setAttribute('aria-label','Project external links');
      for (const item of project.externalLinks) {
        const a=el('a','work-inline-external-link',item.url); 
        a.href=item.url;
        a.target='_blank';
        a.rel='noopener noreferrer';
        links.append(a);
      }
      content.append(links);
    }

    const gallery = el('div','work-inline-image-grid');
    gallery.setAttribute('aria-label', 'Project images');
    const images = project.images?.length ? project.images : [''];
    gallery.classList.toggle('is-single-photo', images.length === 1);
    if (images.length >= 1 && images.length <= 4) {
      gallery.classList.add(`photo-count-${images.length}`);
    }
    images.forEach((src,i) => {
      const resolved=imageURL(src);
      const item=el(resolved?'button':'div','work-inline-image-item');
      if (resolved) {
        item.type='button';
        item.setAttribute('aria-label',`${project.title || 'Project'} — enlarge image ${i+1}`);
        const img=el('img','work-inline-image');
        img.alt=`${project.title || 'Project'} — image ${i+1}`;
        img.decoding='async';
        img.loading=i<6?'eager':'lazy';
        img.draggable=false;
        img.addEventListener('load', () => {
          item.classList.toggle('is-landscape', img.naturalWidth > img.naturalHeight);
        });
        loadWorkImage(img, src, () => {
          item.disabled=true;
          img.replaceWith(el('div','work-inline-placeholder',`IMAGE ${pads(i+1)}`));
        });
        item.append(img);
        item.addEventListener('click',()=>enlargeProjectImage(src,project.title,i,item,images));
      } else {
        item.append(el('div','work-inline-placeholder',`IMAGE ${pads(i+1)}`));
      }
      gallery.append(item);
    });
    content.append(gallery);
    panel.append(header,content);
    panel._keyboardAbort?.abort();
    panel._sizeObserver?.disconnect();
    panel._sizeObserver=null;
  }

  let resizeObserver = null;
  let cvContentObserver = null;
  let cvExpanded = false;
  let measurePending = false;

  function fillInlineCV(panel) {
    panel.replaceChildren();
    const source = document.getElementById('about-layout');
    if (!source) {
      panel.append(el('p', 'work-cv-status', 'Loading CV…'));
      return;
    }
    const layout = source.cloneNode(true);
    layout.removeAttribute('id');
    layout.removeAttribute('aria-live');
    layout.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    panel.append(layout);
  }

  function measureMasonry() {
    measurePending=false;
    if (workView !== 'image') return;
    const grid=root.querySelector('.work-grid');
    if (!grid) return;
    const styles=getComputedStyle(grid);
    const rowHeight=parseFloat(styles.gridAutoRows);
    const rowGap=parseFloat(styles.rowGap) || 0;
    if (!rowHeight || Number.isNaN(rowHeight)) return;
    for (const tile of grid.querySelectorAll('.work-tile')) {
      const card=tile.querySelector('.work-tile-inner');
      const h=card.getBoundingClientRect().height;
      tile.style.gridRowEnd=`span ${Math.max(1,Math.ceil((h+rowGap)/(rowHeight+rowGap)))}`;
    }
  }
  function scheduleMeasure() {
    if (!measurePending) { measurePending=true; requestAnimationFrame(measureMasonry); }
  }
  function render(projects) {
    resizeObserver?.disconnect();
    cvContentObserver?.disconnect();
    root.replaceChildren();
    workSection.classList.remove('is-project-detail-open');
    const projectPanel=el('section','work-project-panel');
    projectPanel.hidden=true;
    projectPanel.id='work-project-panel';
    projectPanel.setAttribute('role','region');
    projectPanel.setAttribute('aria-label','Project details');
    const projectButtons=[];
    let openProjectIndex=-1;
    let motionToken = 0;
    let motionFrame = 0;
    const topInset = () => (document.querySelector('body.onepage > header')?.offsetHeight || 72) + 14;
    const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

    function cancelMotion() {
      motionToken += 1;
      cancelAnimationFrame(motionFrame);
      mobileDetailOpening = false;
      return motionToken;
    }

    function scrollToWorkTop(token, done) {
      const start = window.scrollY;
      const destination = Math.max(0, start + root.getBoundingClientRect().top - topInset());
      const distance = destination - start;
      if (Math.abs(distance) < 3 || reducedMotion()) {
        if (token !== motionToken) return;
        window.scrollTo({top:destination, behavior:'auto'});
        done();
        return;
      }
      const duration = Math.min(970, Math.max(350, 310 + Math.sqrt(Math.abs(distance)) * 7));
      let startTime;
      const advance = now => {
        if (token !== motionToken) return;
        if (startTime === undefined) startTime = now;
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = progress < .5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
        window.scrollTo({top:start + distance * eased, behavior:'auto'});
        if (progress < 1) motionFrame = requestAnimationFrame(advance);
        else done();
      };
      motionFrame = requestAnimationFrame(advance);
    }

    function revealPanel(panel) {
      const sequence = (panel._revealSequence || 0) + 1;
      panel._revealSequence = sequence;
      if (reducedMotion()) {
        mobileDetailOpening = false;
        updateViewSwitchVisibility();
        return;
      }
      const actualHeight = panel.getBoundingClientRect().height;
      const visibleHeight = Math.min(actualHeight, Math.max(window.innerHeight + 50, 420));
      if (visibleHeight < 1) {
        mobileDetailOpening = false;
        updateViewSwitchVisibility();
        return;
      }
      panel.style.transition = 'none';
      panel.style.overflow = 'hidden';
      panel.style.height = '0px';
      panel.style.opacity = '0';
      panel.getBoundingClientRect();
      panel.style.transition = 'height 390ms cubic-bezier(.22,1,.36,1),opacity 230ms ease-out';
      panel.style.height = `${visibleHeight}px`;
      panel.style.opacity = '1';
      window.setTimeout(() => {
        if (panel._revealSequence !== sequence) return;
        panel.style.removeProperty('transition');
        panel.style.removeProperty('overflow');
        panel.style.removeProperty('height');
        panel.style.removeProperty('opacity');
        mobileDetailOpening = false;
        updateViewSwitchVisibility();
      }, 460);
    }

    function closeProject(trigger = null) {
      cancelMotion();
      if (openProjectIndex < 0) return;
      const oldTop = trigger?.isConnected ? trigger.getBoundingClientRect().top : null;
      openProjectIndex = -1;
      projectPanel._revealSequence = (projectPanel._revealSequence || 0) + 1;
      projectPanel.hidden = true;
      projectPanel.style.removeProperty('transition');
      projectPanel.style.removeProperty('overflow');
      projectPanel.style.removeProperty('height');
      projectPanel.style.removeProperty('opacity');
      workSection.classList.remove('is-project-detail-open');
      projectPanel._sizeObserver?.disconnect();
      projectPanel._keyboardAbort?.abort();
      projectButtons.forEach(({button}) => button.setAttribute('aria-expanded','false'));
      if (oldTop !== null) {
        const newTop = trigger.getBoundingClientRect().top;
        const correction = newTop - oldTop;
        if (Math.abs(correction) > 1) window.scrollBy({top:correction, behavior:'auto'});
      }
      updateViewSwitchVisibility();
    }

    projectPanel.addEventListener('portfolio-close-project', () => closeProject());
    projectPanel.addEventListener('portfolio-filter-projects', () => closeProject());

    function toggleProject(index, trigger) {
      if (openProjectIndex === index) { closeProject(trigger); return; }
      const token = cancelMotion();
      mobileDetailOpening = true;
      updateViewSwitchVisibility();
      scrollToWorkTop(token, () => {
        if (token !== motionToken) return;
        if (cvExpanded) updateCVExpanded(false);
        projectPanel._sizeObserver?.disconnect();
        projectPanel.style.removeProperty('transition');
        projectPanel.style.removeProperty('overflow');
        projectPanel.style.removeProperty('height');
        projectPanel.style.removeProperty('opacity');
        openProjectIndex = index;
        makeProjectDetail(projectPanel, projects[index], index, projects.length);
        projectPanel.hidden = false;
        workSection.classList.add('is-project-detail-open');
        projectButtons.forEach(({button,projectIndex}) => button.setAttribute('aria-expanded',String(projectIndex === index)));
        revealPanel(projectPanel);
        updateViewSwitchVisibility();
      });
    }
    const grid=el('div','work-grid');
    const cvTile = el('div','work-tile work-cv-image-tile');
    const cvImageButton = el('button','work-tile-inner work-cv-image-toggle');
    cvImageButton.type = 'button';
    cvImageButton.setAttribute('aria-label','Expand CV above projects');
    cvImageButton.setAttribute('aria-controls','work-cv-panel');
    cvImageButton.setAttribute('aria-expanded',String(cvExpanded));
    const cvImageWrap = el('div','work-tile-image');
    cvImageWrap.append(cvPlaceholder());
    const cvImageMeta = el('div','work-tile-meta');
    const cvImageHeading = el('div','work-tile-heading');
    cvImageHeading.append(el('span','work-tile-name','CV'));
    if (cvYear) cvImageHeading.append(el('span','work-tile-year',cvYear));
    cvImageMeta.append(cvImageHeading,el('div','work-tile-type',cvSubtitle));
    cvImageButton.append(cvImageWrap,cvImageMeta);
    cvTile.append(cvImageButton);
    grid.append(cvTile);
    if (!projects.length) grid.append(el('p','work-empty-list','No projects yet.'));
    projects.forEach((project,i) => {
      const tile=el('div','work-tile');
      tile.dataset.projectIndex = String(i);
      const button=el('button','work-tile-inner');
      button.type='button';
      button.setAttribute('aria-label',`Expand ${project.title || `Project ${i+1}`} above projects`);
      button.setAttribute('aria-expanded','false');
      button.setAttribute('aria-controls','work-project-panel');
      const imageWrap=el('div','work-tile-image');
      const sourceRaw = (project.cover && imageURL(project.cover)) ? project.cover
        : (project.images?.find(x => imageURL(x)) || '');
      if (imageURL(sourceRaw)) {
        const img=el('img');
        img.alt='';
        img.loading=i<6?'eager':'lazy';
        img.decoding='async';
        img.addEventListener('load',scheduleMeasure);
        loadWorkImage(img, sourceRaw, () => {
          img.remove();
          imageWrap.append(el('div','work-tile-placeholder', 'IMAGE 01'));
          scheduleMeasure();
        });
        imageWrap.append(img);
      } else {
        const placeholder=el('div','work-tile-placeholder','IMAGE 01');
        placeholder.style.aspectRatio=project.previewRatio || ['3 / 4','4 / 3','1 / 1','2 / 3'][i%4];
        imageWrap.append(placeholder);
      }
      button.append(imageWrap);
      const meta=el('div','work-tile-meta');
      const titleRow=el('div','work-tile-heading');
      titleRow.append(el('span','work-tile-name',project.title || 'Untitled Project'));
      if (project.year) titleRow.append(el('span','work-tile-year',project.year));
      meta.append(titleRow);
      const typeLabel=String(project.type || '').trim();
      const previewDescription=String(project.shortDescription || '').trim();
      if (typeLabel) meta.append(el('div','work-tile-type work-project-type',typeLabel));
      if (previewDescription) {
        meta.append(el('div','work-tile-type work-project-description-preview',previewDescription));
      }
      button.append(meta);
      button.addEventListener('click',()=>toggleProject(i,button));
      projectButtons.push({button,projectIndex:i});
      tile.append(button);
      grid.append(tile);
    });
    const list = el('div','work-index');
    list.setAttribute('aria-label','CV and projects in list view');

    const cvButton = el('button', 'work-index-row work-cv-toggle');
    cvButton.type = 'button';
    cvButton.setAttribute('aria-controls', 'work-cv-panel');
    cvButton.setAttribute('aria-expanded', String(cvExpanded));
    cvButton.append(
      el('span','work-index-title','CV'),
      el('span','work-index-type',cvSubtitle),
      el('span','work-index-year',cvYear)
    );
    const cvPanel = el('div','work-cv-panel');
    cvPanel.id = 'work-cv-panel';
    cvPanel.hidden = !cvExpanded;
    cvPanel.setAttribute('role', 'region');
    cvPanel.setAttribute('aria-label', 'Curriculum Vitae');
    cvPanel.tabIndex = 0; 
    function updateCVExpanded(expanded) {
      if(expanded)closeProject(false);
      cvExpanded = expanded;
      cvPanel.hidden = !expanded;
      cvButton.setAttribute('aria-expanded', String(expanded));
      cvImageButton.setAttribute('aria-expanded',String(expanded));
      cvImageButton.setAttribute('aria-label',expanded ? 'Collapse CV' : 'Expand CV above projects');
      cvContentObserver?.disconnect();
      if (expanded) {
        fillInlineCV(cvPanel);
        cvPanel.scrollTop = 0;
        const source = document.getElementById('about-layout');
        if (source && 'MutationObserver' in window) {
          cvContentObserver = new MutationObserver(() => {
            if (!cvPanel.hidden) { fillInlineCV(cvPanel); scheduleMeasure(); }
          });
          cvContentObserver.observe(source, {subtree:true, childList:true, characterData:true});
        }
      }
      scheduleMeasure();
    }
    function toggleCV(trigger) {
      const opening = !cvExpanded;
      const token = cancelMotion();
      if (!opening) {
        const previousTop = trigger.getBoundingClientRect().top;
        updateCVExpanded(false);
        const correction = trigger.getBoundingClientRect().top - previousTop;
        if (Math.abs(correction) > 1) window.scrollBy({top:correction,behavior:'auto'});
        updateViewSwitchVisibility();
        return;
      }
      mobileDetailOpening = true;
      updateViewSwitchVisibility();
      scrollToWorkTop(token, () => {
        if (token !== motionToken) return;
        if (openProjectIndex >= 0) closeProject();
        mobileDetailOpening = true;
        updateCVExpanded(true);
        revealPanel(cvPanel);
        updateViewSwitchVisibility();
      });
    }
    cvImageButton.addEventListener('click', () => toggleCV(cvImageButton));
    cvButton.addEventListener('click', () => toggleCV(cvButton));
    list.append(cvButton);
    if (cvExpanded) updateCVExpanded(true);

    projects.forEach((project,i) => {
      const row = el('button','work-index-row');
      row.dataset.projectIndex = String(i);
      row.type = 'button';
      row.setAttribute('aria-label',`Expand ${project.title || `Project ${i+1}`} above projects`);
      row.setAttribute('aria-expanded','false');
      row.setAttribute('aria-controls','work-project-panel');
      const listDetails=el('span','work-index-type');
      if (project.type?.trim()) {
        listDetails.append(el('span','work-index-type-line',project.type.trim()));
      }
      if (project.shortDescription?.trim()) {
        listDetails.append(el('span','work-index-description-line',project.shortDescription.trim()));
      }
      if (!listDetails.childNodes.length) listDetails.textContent='—';
      row.append(
        el('span','work-index-title',project.title || 'Untitled Project'),
        listDetails,
        el('span','work-index-year',project.year || '—')
      );
      row.addEventListener('click',()=>toggleProject(i,row));
      projectButtons.push({button:row,projectIndex:i});
      list.append(row);
    });
    root.append(cvPanel,projectPanel,grid,list);
    currentProjectPanel=projectPanel;
    currentCVPanel = cvPanel;
    currentCVImageButton = cvImageButton;
    currentCVListButton = cvButton;
    updateCVThumbnail();
    updateCVSubtitle();
    updateCVYear();
    updateTypeFilters(projects);
    if ('ResizeObserver' in window) {
      resizeObserver=new ResizeObserver(scheduleMeasure);
      for (const card of grid.querySelectorAll('.work-tile-inner')) resizeObserver.observe(card);
    }
    showView(workView);
    updateViewSwitchVisibility();
  }
  window.addEventListener('resize',scheduleMeasure,{passive:true});

  if (!WORK_SHEET_ID) {
    render(sortProjects(SAMPLE_PROJECTS.map(project => ({...project, type: displayProjectType(project.type)}))));
    return;
  }
  window.workSheetCallback = response => {
    if (response?.status === 'error') {
      root.replaceChildren(el('p','page-loading','Unable to load work. Please check the Google Sheets sharing settings.'));
      return;
    }
    const rows=response?.table?.rows || [];
    preferredTypeOrder = [...new Set(rows.slice(1)
      .map(row => cell(row?.c?.[13]))
      .filter(label => label && typeKey(label) !== 'type_order')
      .map(typeKey))];
    const projects=rows.map(fromSheet);
    function displayProjects() {
      const items=projects.filter(p => (p.title || p.images.length) &&
        p.title?.trim().toLowerCase()!=='title' &&
        p.status?.trim().toLowerCase()!=='status');
      render(sortProjects(items));
    }
    displayProjects();
    projects.forEach((project, rowIndex) => {
      if (rowIndex === 0 || !isPublished(project) || project.title) return;
      const sheetRow = rowIndex + 1; 
      const callbackName = `workTitleCellCallback_${sheetRow}`;
      const titleScript = document.createElement('script');
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        delete window[callbackName];
        titleScript.remove();
      };
      const timeout = setTimeout(finish, 7000);
      window[callbackName] = result => {
        if (result?.status !== 'error') {
          const title = cell(result?.table?.rows?.[0]?.c?.[0]);
          if (title && title.toUpperCase() !== 'TITLE') {
            project.title = title;
            displayProjects();
          }
        }
        finish();
      };
      titleScript.onerror = finish;
      titleScript.src = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(WORK_SHEET_ID)}/gviz/tq?gid=${encodeURIComponent(WORK_SHEET_GID)}&range=C${sheetRow}:C${sheetRow}&headers=0&tqx=out:json;responseHandler:${callbackName}`;
      document.body.append(titleScript);
    });
    projects.forEach((project, rowIndex) => {
      if (rowIndex === 0 || !isPublished(project) || project.year) return;
      const sheetRow = rowIndex + 1;
      const callbackName = `workYearTextCallback_${sheetRow}`;
      const yearScript = document.createElement('script');
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        delete window[callbackName];
        yearScript.remove();
      };
      const timeout = setTimeout(finish, 7000);
      window[callbackName] = result => {
        if (result?.status !== 'error') {
          const yearText = cell(result?.table?.rows?.[0]?.c?.[0]);
          if (yearText && yearText.toUpperCase() !== 'YEAR') {
            project.year = yearText;
            displayProjects();
          }
        }
        finish();
      };
      yearScript.onerror = finish;
      yearScript.src = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(WORK_SHEET_ID)}/gviz/tq?gid=${encodeURIComponent(WORK_SHEET_GID)}&range=E${sheetRow}:E${sheetRow}&headers=0&tqx=out:json;responseHandler:${callbackName}`;
      document.body.append(yearScript);
    });
  };
  const script=document.createElement('script');
  script.src=`https://docs.google.com/spreadsheets/d/${encodeURIComponent(WORK_SHEET_ID)}/gviz/tq?gid=${encodeURIComponent(WORK_SHEET_GID)}&range=A1:N200&headers=0&tqx=out:json;responseHandler:workSheetCallback`;
  script.onerror=()=>root.replaceChildren(el('p','page-loading','Unable to load work. Please check the Google Sheets sharing settings.'));
  document.body.append(script);
})();
