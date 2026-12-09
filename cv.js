

(() => {
  const SHEET_ID = '1NSREMM40ZosSCai_r9TVcnOHYHJ4fuFf1F58e9Izn5Q';
  const SHEET_GID = '0';
  const layout = document.getElementById('about-layout');
  const contactPanel = document.getElementById('about-contact');
  const contactContent = document.getElementById('contactContent');
  if (!layout || !contactContent) return;

  const create = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const cellValue = cell => {
    if (!cell) return '';
    const formatted = cell.f;
    const raw = cell.v;
    return String(formatted !== undefined && formatted !== null && String(formatted) !== ''
      ? formatted : (raw ?? '')).trim();
  };
  const blocks = text => text.split(/\r?\n\s*\r?\n/).map(value => value.trim()).filter(Boolean);

  function firstRowThumbnail(row) {
    for (const part of cellValue(row?.c?.[0]).split(/\r?\n|\s*\|\s*/)) {
        const value = part.trim();
        if (!/^https?:\/\//i.test(value)) continue;
        try {
          const url = new URL(value);
          if (url.hostname === 'drive.google.com') {
            const fileId = url.pathname.match(/^\/file\/d\/([\w-]+)/)?.[1] || url.searchParams.get('id');
            if (fileId) return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1600`;
          }
        } catch (_) { continue; }
        return value;
    }
    return '';
  }

  function renderContacts(rows) {
    const contacts = rows.map(row => {
      const c = row?.c || [];
      return {
        platform: cellValue(c[1]), 
        id: cellValue(c[2]),       
        memo: cellValue(c[3])      
      };
    }).filter(item => item.platform || item.id || item.memo);
    contactContent.replaceChildren();
    if (!contacts.length) {
      contactContent.append(create('p', 'contact-error', 'No contact details available.'));
      return;
    }
    contacts.forEach(({platform, id, memo}) => {
      const row = create('p');
      const label = create('span', 'contact-platform', platform);
      const value = create('span', 'contact-value');
      const note = create('span', 'contact-memo', memo);
      row.append(label, value, note);
      if (id) {
        const type = platform.toLowerCase();
        let href = '';
        if (type.includes('email')) href = 'mailto:' + id.replace(/^mailto:/i, '');
        else if (type.includes('insta')) href = 'https://www.instagram.com/' + id.replace(/^@/, '') + '/';
        else if (type.includes('youtube')) href = 'https://www.youtube.com/' + (id.startsWith('@') ? id : '@' + id);
        else if (/^https?:\/\//i.test(id)) href = id;
        if (/^(https?:\/\/|mailto:)/i.test(href)) {
          const link = create('a', '', id);
          link.href = href;
          if (!href.toLowerCase().startsWith('mailto:')) {
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
          }
          value.append(link);
        } else value.textContent = id;
      }
      contactContent.append(row);
    });
  }

  let cellRequestId = 0;
  function readResumeSheetRow(sheetRow) {
    return new Promise(resolve => {
      const callback = `cvYearRecovery${++cellRequestId}`;
      const script = document.createElement('script');
      let settled = false;
      const finish = data => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        script.remove();
        delete window[callback];
        resolve(data);
      };
      window[callback] = response => {
        if (response?.status === 'error') return finish(null);
        const cells = response?.table?.rows?.[0]?.c || [];
        finish({ heading:cellValue(cells[0]), year:cellValue(cells[1]), description:cellValue(cells[2]) });
      };
      script.onerror = () => finish(null);
      script.src = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq` +
        `?gid=${SHEET_GID}&range=E${sheetRow}:G${sheetRow}&headers=0` +
        `&tqx=out:json;responseHandler:${callback}`;
      const timer = setTimeout(() => finish(null), 4000);
      document.body.append(script);
    });
  }

  const normalizeSheetText = text => String(text || '').replace(/\s+/g, ' ').trim();
  async function recoverYear(rowIndex, expectedHeading, expectedDescription) {
    const targetHeading = normalizeSheetText(expectedHeading);
    const targetDescription = normalizeSheetText(expectedDescription);
    if (!targetHeading && !targetDescription) return '';
    const nominalSheetRow = rowIndex + 1;
    for (const offset of [0, 1, -1, 2, -2]) {
      const sheetRow = nominalSheetRow + offset;
      if (sheetRow < 2) continue;
      const record = await readResumeSheetRow(sheetRow);
      if (!record) continue;
      if (normalizeSheetText(record.heading) !== targetHeading) continue;
      if (normalizeSheetText(record.description) !== targetDescription) continue;
      return record.year;
    }
    return '';
  }

  function drawContent(container, value, isLanguage) {
    for (const block of blocks(value)) {
      if (isLanguage) {
        const lines = block.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
        const matches = lines.map(line => line.match(/^(.+?)\s*\|\s*(\d+(?:\.\d+)?)\s*%?$/));
        if (lines.length && matches.every(Boolean)) {
          for (const match of matches) {
            const name = match[1].trim();
            const percent = Math.max(0, Math.min(100, Number(match[2])));
            const item = create('div', 'about-language-item');
            const track = create('div', 'about-language-track');
            const fill = create('div', 'about-language-fill', name);
            fill.style.width = `${percent}%`;
            track.setAttribute('role', 'img');
            track.setAttribute('aria-label', `${name}: ${percent}%`);
            track.append(fill);
            item.append(track);
            container.append(item);
          }
          continue;
        }
      }
      container.append(create('p', '', block));
    }
  }
  function drawEntry(container, label, content, isLanguage) {
    if (!label && !content) return;
    const entry = create('div', 'about-entry');
    const date = create('p', 'about-entry-date', label);
    const details = create('div', 'about-entry-content');
    if (content) drawContent(details, content, isLanguage);
    entry.append(date, details);
    container.append(entry);
  }
  function showError() {
    contactContent.replaceChildren(create('p', 'contact-error', 'Unable to load CV. Please check the Google Sheets sharing settings.'));
    const introColumn = create('section', 'about-intro-column');
    introColumn.append(create('p', 'about-status', 'Unable to load CV. Please check the Google Sheets sharing settings.'));
    if (contactPanel) introColumn.append(contactPanel);
    layout.replaceChildren(introColumn);
  }

  function renderCV(rows) {
    const introKorean = cellValue(rows[0]?.c?.[0]); 
    const introEnglish = cellValue(rows[1]?.c?.[0]); 
    const introColumn = create('section', 'about-intro-column');
    const introBlock = create('div', 'about-block about-intro');
    introBlock.append(create('h2', 'about-heading', 'ABOUT'));
    if (introKorean) { const paragraph = create('p', '', introKorean); paragraph.lang='ko'; introBlock.append(paragraph); }
    if (introEnglish) { const paragraph = create('p', '', introEnglish); paragraph.lang='en'; introBlock.append(paragraph); }
    introColumn.append(introBlock);
    if (contactPanel) introColumn.append(contactPanel);

    const sectionsColumn = create('section', 'about-sections-column');
    let currentHeading = '';
    let currentBody = null;
    rows.forEach(row => {
      const cells = row?.c || [];
      const heading = cellValue(cells[4]); 
      const label = cellValue(cells[5]);   
      const content = cellValue(cells[6]); 
      if (heading && heading.toLowerCase() !== currentHeading.toLowerCase()) {
        currentHeading = heading;
        const section = create('section', 'about-block');
        section.append(create('h2', 'about-heading', heading));
        currentBody = create('div', 'about-text');
        section.append(currentBody);
        sectionsColumn.append(section);
      }
      if (!currentBody || (!label && !content)) return;
      drawEntry(currentBody, label, content, /^languages?$/i.test(currentHeading));
    });

    layout.replaceChildren(introColumn, sectionsColumn);
  }

  function recoverCVCardYear() {
    return new Promise(resolve => {
      const callback = `cvCardYearRecovery${++cellRequestId}`;
      const script = document.createElement('script');
      let done = false;
      const finish = value => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        script.remove();
        delete window[callback];
        resolve(value);
      };
      window[callback] = response => finish(response?.status === 'error'
        ? '' : cellValue(response?.table?.rows?.[0]?.c?.[0]));
      script.onerror = () => finish('');
      script.src = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq` +
        `?gid=${SHEET_GID}&range=C1:C1&headers=0` +
        `&tqx=out:json;responseHandler:${callback}`;
      const timer = setTimeout(() => finish(''), 4000);
      document.body.append(script);
    });
  }

  window.aboutSheetCallback = async response => {
    if (response?.status === 'error') { showError(); return; }
    const allRows = response?.table?.rows || [];
    const cardYear = cellValue(allRows[0]?.c?.[2]);
    document.dispatchEvent(new CustomEvent('portfolio-cv-thumbnail', {
      detail: {
        url: firstRowThumbnail(allRows[0]), 
        subtitle: cellValue(allRows[0]?.c?.[1]), 
        year: cardYear                       
      }
    }));
    if (!cardYear) {
      recoverCVCardYear().then(year => {
        if (year) document.dispatchEvent(new CustomEvent('portfolio-cv-year', {detail:{year}}));
      });
    }
    const rows = allRows.slice(1);
    renderContacts(rows);
    renderCV(rows);
    const missingYears = [];
    rows.forEach((row, index) => {
      const cells = row?.c || [];
      if (!cellValue(cells[5]) && (cellValue(cells[4]) || cellValue(cells[6]))) {
        missingYears.push(index);
      }
    });
    if (missingYears.length) {
      await Promise.all(missingYears.map(async index => {
        const cells = rows[index]?.c || [];
        const value = await recoverYear(index + 1, cellValue(cells[4]), cellValue(cells[6]));
        if (value) {
          if (!rows[index].c) rows[index].c = [];
          rows[index].c[5] = {v:value};
        }
      }));
      renderCV(rows);
    }
  };

  const script = document.createElement('script');
  script.src = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq` +
    `?gid=${SHEET_GID}&range=A1:G100&headers=0&tqx=out:json;responseHandler:aboutSheetCallback`;
  script.onerror = showError;
  document.body.append(script);
})();
