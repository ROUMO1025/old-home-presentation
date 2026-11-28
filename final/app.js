(() => {
  'use strict';

  function startDeck() {
    const stage = document.getElementById('stage');
    const slides = Array.from(document.querySelectorAll('section.slide'));
    if (!stage || !slides.length) return;

    const byId = (id) => document.getElementById(id);
    const notesDialog = byId('notes-dialog');
    const notesContent = byId('notes-content');
    const editButton = byId('edit-btn');
    const notesButton = byId('notes-btn');
    const downloadButton = byId('download-btn');
    const storageId = document.documentElement.dataset.deckStorageId || 'old-home-presentation-v1';
    const storageKey = `${storageId}:edits`;
    const editable = Array.from(document.querySelectorAll('[data-edit]'));
    let current = 0;
    let editing = false;
    let exporting = false;
    let saveTimer;
    const query = new URLSearchParams(location.search);
    const capture = query.get('capture') === '1';
    const allSteps = query.get('steps') === 'all';
    const steps = slides.map(() => 0);
    const maxStep = (index) => Math.max(0, ...Array.from(slides[index].querySelectorAll('[data-step]'), el => Number(el.dataset.step) || 0));
    if (capture) document.documentElement.classList.add('capture');

    const editKeys = new Set();
    editable.forEach((element, index) => {
      let key = element.dataset.editKey || element.getAttribute('data-edit') || `field-${index}`;
      if (editKeys.has(key)) key = `${key}-${index}`;
      element.dataset.editKey = key;
      editKeys.add(key);
    });

    const allowedMarkup = new Set(['BR', 'SPAN', 'EM', 'STRONG', 'B', 'I', 'U', 'S', 'SMALL', 'MARK', 'SUB', 'SUP', 'DIV', 'P']);
    function cleanEditedHTML(html) {
      const template = document.createElement('template');
      template.innerHTML = String(html);
      for (const node of Array.from(template.content.querySelectorAll('*')).reverse()) {
        if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META'].includes(node.tagName)) {
          node.remove();
        } else if (!allowedMarkup.has(node.tagName)) {
          node.replaceWith(...node.childNodes);
        } else {
          for (const attribute of Array.from(node.attributes)) {
            const safeInlineStyle = attribute.name === 'style' && !/url\s*\(|expression\s*\(|javascript:|@import/i.test(attribute.value);
            if (attribute.name !== 'class' && !safeInlineStyle) node.removeAttribute(attribute.name);
          }
        }
      }
      return template.innerHTML;
    }

    function restoreEdits() {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
        editable.forEach((element) => {
          const value = saved[element.dataset.editKey];
          if (typeof value === 'string') element.innerHTML = cleanEditedHTML(value);
        });
      } catch (_) {
        // The deck remains usable when browser storage is unavailable.
      }
    }

    function saveEdits() {
      clearTimeout(saveTimer);
      const values = {};
      editable.forEach((element) => { values[element.dataset.editKey] = element.innerHTML; });
      try { localStorage.setItem(storageKey, JSON.stringify(values)); } catch (_) { /* Private browsing can disable storage. */ }
    }

    function toggleEdit(force) {
      editing = typeof force === 'boolean' ? force : !editing;
      document.body.classList.toggle('editing', editing);
      document.body.dataset.editMode = String(editing);
      editable.forEach((element) => {
        element.contentEditable = String(editing);
        element.spellcheck = editing;
      });
      if (editButton) {
        editButton.classList.toggle('active', editing);
        editButton.setAttribute('aria-pressed', String(editing));
        editButton.title = editing ? 'Finish editing (E)' : 'Edit slide text (E)';
      }
      if (!editing) {
        saveEdits();
        if (document.activeElement && document.activeElement.isContentEditable) document.activeElement.blur();
      }
      return editing;
    }

    function openDialogs() { return Array.from(document.querySelectorAll('dialog[open]')); }
    function closeDialog(dialog) {
      if (!dialog) return;
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
      if (dialog === notesDialog && notesButton) notesButton.setAttribute('aria-expanded', 'false');
    }
    function closeDialogs() { openDialogs().forEach(closeDialog); }
    function openDialog(dialog) {
      if (!dialog) return;
      closeDialogs();
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      if (dialog === notesDialog && notesButton) notesButton.setAttribute('aria-expanded', 'true');
    }

    function speakerFor(index) { return index < 3 ? 'A' : index < 6 ? 'B' : 'C'; }
    function renderNotes() {
      if (!notesContent) return;
      const script = Array.isArray(window.SPEAKER_SCRIPT) ? window.SPEAKER_SCRIPT : [];
      const entry = script.find((item) => Number(item.slide) === current + 1) || script[current];
      notesContent.replaceChildren();
      const heading = document.createElement('h2');
      heading.className = 'notes-heading';
      heading.textContent = entry ? entry.title : `Slide ${current + 1}`;
      const meta = document.createElement('p');
      meta.className = 'notes-meta';
      const seconds = entry && Number(entry.seconds);
      const duration = seconds ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : '';
      meta.textContent = `Slide ${current + 1} / ${slides.length} · ${(entry && entry.speaker_name) || `Speaker ${(entry && entry.speaker) || speakerFor(current)}`}${duration ? ` · ${duration}` : ''}`;
      notesContent.append(heading, meta);
      const grid = document.createElement('div');
      grid.className = 'notes-grid';
      [['English', 'en', 'en'], ['中文', 'zh', 'zh-CN']].forEach(([label, key, language]) => {
        const section = document.createElement('section');
        section.className = `notes-section notes-${key}`;
        section.lang = language;
        const title = document.createElement('h3');
        title.textContent = label;
        section.append(title);
        const text = entry && entry[key] ? String(entry[key]) : (key === 'en' ? 'Speaker notes will appear here.' : '此页讲稿暂未添加。');
        text.split(/\n\s*\n/).forEach((paragraph) => {
          const p = document.createElement('p');
          p.textContent = paragraph;
          section.append(p);
        });
        grid.append(section);
      });
      notesContent.append(grid);
      notesContent.scrollTop = 0;
    }

    function toggleNotes() {
      if (notesDialog && notesDialog.open) closeDialog(notesDialog);
      else { renderNotes(); openDialog(notesDialog); }
    }

    const dotsContainer = byId('dots');
    const dots = slides.map((_, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dot';
      dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
      dot.title = `Slide ${index + 1}`;
      dot.addEventListener('click', () => goTo(index));
      return dot;
    });
    if (dotsContainer) dotsContainer.replaceChildren(...dots);

    function updateSteps() {
      slides.forEach((slide, index) => {
        slide.querySelectorAll('[data-step]').forEach(element => {
          const shown = Number(element.dataset.step) <= steps[index];
          element.classList.toggle('is-revealed', shown);
          element.setAttribute('aria-hidden', String(!shown));
          element.inert = !shown;
        });
      });
      const total = maxStep(current);
      if (byId('step-status')) byId('step-status').textContent = total ? `BUILD ${steps[current]} / ${total}` : '';
      if (byId('prev')) byId('prev').disabled = current === 0 && steps[current] === 0;
      if (byId('next')) byId('next').disabled = current === slides.length - 1 && steps[current] === total;
      document.dispatchEvent(new CustomEvent('stepchange', { detail: { slide: current + 1, step: steps[current], total } }));
    }
    function setStep(step) {
      steps[current] = Math.max(0, Math.min(maxStep(current), Number(step) || 0));
      updateSteps();
      return steps[current];
    }
    function next() {
      if (steps[current] < maxStep(current)) return setStep(steps[current] + 1);
      return goTo(current + 1);
    }
    function previous() {
      if (steps[current] > 0) return setStep(steps[current] - 1);
      const destination = Math.max(0, current - 1);
      steps[destination] = maxStep(destination);
      return goTo(destination);
    }
    function goTo(index, updateHash = true) {
      current = Math.max(0, Math.min(slides.length - 1, Number(index) || 0));
      slides.forEach((slide, slideIndex) => {
        const active = slideIndex === current;
        slide.classList.toggle('active', active);
        slide.setAttribute('aria-hidden', String(!active));
        slide.inert = !active;
        if (!active) slide.querySelectorAll('video').forEach(video => video.pause());
      });
      dots.forEach((dot, dotIndex) => {
        dot.classList.toggle('active', dotIndex === current);
        if (dotIndex === current) dot.setAttribute('aria-current', 'step');
        else dot.removeAttribute('aria-current');
      });
      const counter = byId('slide-count');
      if (counter) counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      if (byId('prev')) byId('prev').disabled = current === 0;
      if (byId('next')) byId('next').disabled = current === slides.length - 1;
      updateSteps();
      if (notesDialog && notesDialog.open) renderNotes();
      if (updateHash) {
        try { history.replaceState(null, '', `#slide-${current + 1}`); } catch (_) { /* File previews can restrict history. */ }
      }
      document.dispatchEvent(new CustomEvent('slidechange', { detail: { index: current, slide: current + 1 } }));
      return current;
    }

    function scaleToFit() {
      const viewport = document.getElementById('viewport');
      const bounds = viewport ? viewport.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
      const scale = Math.min(bounds.width / 1280, bounds.height / 720);
      stage.style.width = '1280px';
      stage.style.height = '720px';
      stage.style.transformOrigin = 'center center';
      stage.style.transform = `scale(${scale})`;
      document.documentElement.style.setProperty('--stage-scale', String(scale));
    }

    async function toggleFullscreen() {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      } catch (_) { /* Fullscreen can be unavailable in embedded previews. */ }
    }

    const assetCache = new Map();
    const textCache = new Map();
    function assetURL(raw, base) {
      try { return new URL(raw, base || document.baseURI).href; }
      catch (_) { throw new Error(`Cannot resolve asset: ${String(raw).slice(0, 100)}`); }
    }
    async function fetchResponse(url) {
      const target = new URL(url, document.baseURI);
      const response = await fetch(target.href, {
        credentials: target.origin === location.origin ? 'same-origin' : 'omit',
        cache: 'force-cache'
      });
      if (!response.ok) throw new Error(`Cannot include ${target.pathname.split('/').pop() || target.hostname} (${response.status})`);
      return response;
    }
    async function fetchText(url) {
      if (!textCache.has(url)) textCache.set(url, fetchResponse(url).then((response) => response.text()));
      return textCache.get(url);
    }
    async function dataURL(raw, base) {
      if (!raw || /^data:/i.test(raw) || raw.startsWith('#')) return raw;
      const url = assetURL(raw, base);
      if (!assetCache.has(url)) {
        assetCache.set(url, (async () => {
          const response = await fetchResponse(url);
          let blob = await response.blob();
          if (!blob.type || blob.type === 'application/octet-stream') {
            const extension = new URL(url).pathname.split('.').pop().toLowerCase();
            const types = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', gif: 'image/gif', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf', mp4:'video/mp4', webm:'video/webm' };
            if (types[extension]) blob = new Blob([blob], { type: types[extension] });
          }
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('An asset could not be embedded in the offline copy.'));
            reader.readAsDataURL(blob);
          });
        })());
      }
      return assetCache.get(url);
    }

    async function replaceAsync(text, expression, replace) {
      const matches = Array.from(text.matchAll(expression));
      let result = '';
      let cursor = 0;
      for (const match of matches) {
        result += text.slice(cursor, match.index);
        result += await replace(match);
        cursor = match.index + match[0].length;
      }
      return result + text.slice(cursor);
    }
    async function inlineCSS(css, base, chain = new Set()) {
      const importPattern = /@import\s+(?:url\(\s*(?:"([^"]+)"|'([^']+)'|([^\s)]+))\s*\)|"([^"]+)"|'([^']+)')\s*([^;]*);/gi;
      let output = await replaceAsync(css, importPattern, async (match) => {
        const url = assetURL(match[1] || match[2] || match[3] || match[4] || match[5], base);
        if (chain.has(url)) return '';
        const nextChain = new Set(chain);
        nextChain.add(url);
        const imported = await inlineCSS(await fetchText(url), url, nextChain);
        const media = match[6].trim();
        return media && media !== 'all' ? `@media ${media}{\n${imported}\n}` : imported;
      });
      output = await replaceAsync(output, /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi, async (match) => {
        const raw = (match[1] || match[2] || match[3] || '').trim();
        if (!raw || /^data:/i.test(raw) || raw.startsWith('#')) return match[0];
        return `url("${await dataURL(raw, base)}")`;
      });
      return output;
    }

    function safeScriptText(text) {
      return String(text).replace(new RegExp('<' + '/script', 'gi'), '<' + '\\/script');
    }

    async function exportHTML() {
      if (exporting) return;
      exporting = true;
      saveEdits();
      const originalButtonHTML = downloadButton ? downloadButton.innerHTML : '';
      if (downloadButton) {
        downloadButton.disabled = true;
        downloadButton.setAttribute('aria-busy', 'true');
        downloadButton.textContent = 'Preparing…';
      }
      try {
        const clone = document.documentElement.cloneNode(true);
        clone.dataset.deckStorageId = `old-home-final-copy-${Date.now()}`;
        clone.dataset.startSlide = String(current + 1);
        clone.querySelector('body').classList.remove('editing');
        delete clone.querySelector('body').dataset.editMode;
        clone.querySelectorAll('[contenteditable]').forEach((element) => element.removeAttribute('contenteditable'));
        clone.querySelectorAll('dialog').forEach((dialog) => dialog.removeAttribute('open'));
        clone.querySelectorAll('[aria-busy]').forEach((element) => element.removeAttribute('aria-busy'));
        const clonedDownload = clone.querySelector('#download-btn');
        if (clonedDownload) { clonedDownload.innerHTML = originalButtonHTML; clonedDownload.disabled = false; }
        const clonedEdit = clone.querySelector('#edit-btn');
        if (clonedEdit) { clonedEdit.classList.remove('active'); clonedEdit.setAttribute('aria-pressed', 'false'); }
        const clonedNotes = clone.querySelector('#notes-btn');
        if (clonedNotes) clonedNotes.setAttribute('aria-expanded', 'false');

        // Sequential requests also work on small static hosts and local preview servers.
        for (const link of Array.from(clone.querySelectorAll('link[rel="stylesheet"]'))) {
          const href = assetURL(link.getAttribute('href'), document.baseURI);
          const style = document.createElement('style');
          style.textContent = await inlineCSS(await fetchText(href), href, new Set([href]));
          if (link.media) style.media = link.media;
          link.replaceWith(style);
        }
        for (const style of Array.from(clone.querySelectorAll('style'))) {
          style.textContent = await inlineCSS(style.textContent, document.baseURI);
        }
        for (const element of Array.from(clone.querySelectorAll('[style]'))) {
          if (/url\(/i.test(element.getAttribute('style'))) element.setAttribute('style', await inlineCSS(element.getAttribute('style'), document.baseURI));
        }
        const sourceImages = Array.from(document.querySelectorAll('img'));
        const clonedImages = Array.from(clone.querySelectorAll('img'));
        for (let index = 0; index < clonedImages.length; index += 1) {
          const image = clonedImages[index];
          const source = sourceImages[index];
          const raw = (source && (source.currentSrc || source.getAttribute('src'))) || image.getAttribute('src');
          if (raw) image.setAttribute('src', await dataURL(raw, document.baseURI));
          image.removeAttribute('srcset');
          image.removeAttribute('sizes');
          image.removeAttribute('loading');
          image.removeAttribute('crossorigin');
        }
        clone.querySelectorAll('picture source').forEach((source) => source.remove());
        for (const video of Array.from(clone.querySelectorAll('video'))) {
          if (video.getAttribute('poster')) video.setAttribute('poster', await dataURL(video.getAttribute('poster'), document.baseURI));
          if (video.getAttribute('src')) video.setAttribute('src', await dataURL(video.getAttribute('src'), document.baseURI));
          for (const source of Array.from(video.querySelectorAll('source[src]'))) source.setAttribute('src', await dataURL(source.getAttribute('src'), document.baseURI));
        }
        const filmLink = clone.querySelector('.film-link');
        if (filmLink) filmLink.setAttribute('href', document.querySelector('.film-link').href);
        for (const image of Array.from(clone.querySelectorAll('svg image'))) {
          const raw = image.getAttribute('href') || image.getAttribute('xlink:href');
          if (raw) { image.setAttribute('href', await dataURL(raw, document.baseURI)); image.removeAttribute('xlink:href'); }
        }
        for (const link of Array.from(clone.querySelectorAll('link[rel~="icon"]'))) {
          if (link.getAttribute('href')) link.setAttribute('href', await dataURL(link.getAttribute('href'), document.baseURI));
        }
        for (const script of Array.from(clone.querySelectorAll('script'))) {
          if (script.hasAttribute('src')) {
            script.textContent = await fetchText(assetURL(script.getAttribute('src'), document.baseURI));
            ['src', 'integrity', 'crossorigin', 'defer', 'async'].forEach((attribute) => script.removeAttribute(attribute));
          }
          script.textContent = safeScriptText(script.textContent);
        }
        clone.querySelectorAll('base, link[rel="preconnect"], link[rel="dns-prefetch"], link[rel="preload"], link[rel="modulepreload"]').forEach((element) => element.remove());
        const html = '<!DOCTYPE html>\n' + clone.outerHTML;
        const blobURL = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
        const anchor = document.createElement('a');
        anchor.href = blobURL;
        anchor.download = 'Old_Home_Final_Presentation.html';
        anchor.hidden = true;
        document.body.append(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(blobURL), 30000);
        return html;
      } catch (error) {
        assetCache.clear();
        textCache.clear();
        const detail = error && error.message ? error.message : 'An asset could not be read.';
        window.alert(`The offline copy could not be prepared. ${detail}\nPlease try again while the published presentation is open.`);
        return null;
      } finally {
        exporting = false;
        if (downloadButton) {
          downloadButton.innerHTML = originalButtonHTML;
          downloadButton.disabled = false;
          downloadButton.removeAttribute('aria-busy');
        }
      }
    }

    const click = (id, action) => { const element = byId(id); if (element) element.addEventListener('click', action); };
    click('prev', previous);
    click('next', next);
    click('notes-btn', toggleNotes);
    click('edit-btn', () => toggleEdit());
    click('download-btn', exportHTML);
    click('fullscreen-btn', toggleFullscreen);

    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : event.target.parentElement;
      if (!target) return;
      const closer = target.closest('[data-close]');
      if (closer) { event.preventDefault(); closeDialog(closer.closest('dialog')); return; }
      if (editing && target.closest('[data-edit]')) return;
      const zoom = target.closest('[data-zoom]');
      if (zoom) {
        const source = zoom.matches('img') ? zoom : zoom.querySelector('img');
        const enlarged = byId('enlarged-image');
        if (source && enlarged) {
          enlarged.src = source.currentSrc || source.src;
          enlarged.alt = source.alt || 'Enlarged project image';
          const caption = byId('image-caption');
          if (caption) caption.textContent = source.alt || '';
          openDialog(byId('image-dialog'));
        }
      }
    });
    document.querySelectorAll('dialog').forEach((dialog) => {
      dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeDialog(dialog); });
      dialog.addEventListener('close', () => {
        if (dialog === notesDialog && notesButton) notesButton.setAttribute('aria-expanded', 'false');
      });
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeDialog(dialog);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (openDialogs().length) { event.preventDefault(); closeDialogs(); }
        return;
      }
      const target = event.target;
      if (event.ctrlKey || event.metaKey || event.altKey || (target instanceof Element && (target.isContentEditable || target.closest('input, textarea, select, video')))) return;
      if ((event.key === ' ' || event.key === 'Enter') && target instanceof Element && target.closest('button, a')) return;
      if (openDialogs().length) {
        if (event.key.toLowerCase() === 'n' && notesDialog && notesDialog.open) { event.preventDefault(); closeDialog(notesDialog); }
        return;
      }
      switch (event.key.toLowerCase()) {
        case 'arrowright': case 'pagedown': event.preventDefault(); next(); break;
        case 'arrowleft': case 'pageup': event.preventDefault(); previous(); break;
        case ' ': event.preventDefault(); if (event.shiftKey) previous(); else next(); break;
        case 'home': event.preventDefault(); goTo(0); break;
        case 'end': event.preventDefault(); goTo(slides.length - 1); break;
        case 'n': event.preventDefault(); toggleNotes(); break;
        case 'e': event.preventDefault(); toggleEdit(); break;
        case 'f': event.preventDefault(); toggleFullscreen(); break;
        default: break;
      }
    });
    editable.forEach((element) => {
      element.addEventListener('input', () => { clearTimeout(saveTimer); saveTimer = setTimeout(saveEdits, 200); });
      element.addEventListener('blur', saveEdits);
      element.addEventListener('paste', (event) => {
        if (!editing) return;
        event.preventDefault();
        const text = (event.clipboardData || window.clipboardData).getData('text/plain');
        const selection = window.getSelection();
        if (!selection || !selection.rangeCount) return;
        const range = selection.getRangeAt(0);
        if (!element.contains(range.commonAncestorContainer)) return;
        range.deleteContents();
        const fragment = document.createDocumentFragment();
        text.replace(/\r\n?/g, '\n').split('\n').forEach((line, index) => {
          if (index) fragment.append(document.createElement('br'));
          fragment.append(document.createTextNode(line));
        });
        const last = fragment.lastChild;
        range.insertNode(fragment);
        if (last) { range.setStartAfter(last); range.collapse(true); selection.removeAllRanges(); selection.addRange(range); }
        element.dispatchEvent(new Event('input', { bubbles: true }));
      });
    });
    window.addEventListener('resize', scaleToFit);
    document.addEventListener('fullscreenchange', () => {
      scaleToFit();
      const button = byId('fullscreen-btn');
      if (button) button.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement)));
    });
    window.addEventListener('beforeunload', saveEdits);
    window.addEventListener('hashchange', () => {
      const match = location.hash.match(/^#(?:slide-)?(\d+)$/);
      if (match) goTo(Number(match[1]) - 1, false);
    });

    window.exportHTML = exportHTML;
    window.OldHomeDeck = { goTo, next, previous, setStep, getStep: () => steps[current], toggleNotes, toggleEdit, scaleToFit, exportHTML, getIndex: () => current };
    restoreEdits();
    toggleEdit(false);
    const initialHash = location.hash.match(/^#(?:slide-)?(\d+)$/);
    const initialSlide = initialHash ? Number(initialHash[1]) : Number(document.documentElement.dataset.startSlide) || 1;
    if (allSteps) slides.forEach((_, index) => { steps[index] = maxStep(index); });
    goTo(initialSlide - 1, false);
    scaleToFit();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startDeck, { once: true });
  else startDeck();
})();
