/* PlateRuntime — deterministic, asset-driven Canvas style runtime.
 * Classic script: window.STYLE = window.PlateRuntime.create(window.STYLE_CONFIG).
 * No network assets, wall-clock animation, animation frames, or unseeded randomness.
 */
(function (root) {
  'use strict';

  const BRAND_TEXT = 'AuraMate 灵伴';
  const FONT = 'Arial, "PingFang SC", "Microsoft YaHei", sans-serif';
  const SERIF = 'Georgia, "Songti SC", "STSong", serif';
  const HAND = '"Kaiti SC", "STKaiti", "KaiTi", cursive';
  const TAU = Math.PI * 2;

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (a, b, p) => a + (b - a) * p;
  const progress = (t, start, duration) => clamp((t - start) / Math.max(0.00001, duration));
  const easeOut = p => 1 - Math.pow(1 - clamp(p), 3);
  const easeInOut = p => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  const finite = (v, fallback) => Number.isFinite(Number(v)) ? Number(v) : fallback;

  function hash(value) {
    const text = String(value);
    let h = 2166136261 >>> 0;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h ^= h >>> 16; h = Math.imul(h, 0x7feb352d);
    h ^= h >>> 15; h = Math.imul(h, 0x846ca68b);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }

  function roundedRect(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(Math.abs(r), Math.abs(w) / 2, Math.abs(h) / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function ellipsePath(ctx, x, y, rx, ry) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), 0, 0, TAU);
  }

  function safeRelativePath(value) {
    if (typeof value !== 'string' || !value.trim()) throw new Error('Asset path must be a nonempty relative string');
    const path = value.trim();
    let decoded = path;
    try { decoded = decodeURIComponent(path); } catch (_) { /* the literal checks below still apply */ }
    if (/^(?:[a-z][a-z\d+.-]*:|\/|\\|\\\\)/i.test(path) || /^\/\//.test(path)
        || /^(?:[a-z][a-z\d+.-]*:|\/|\\|\\\\)/i.test(decoded) || /^\/\//.test(decoded)
        || /^[a-z]:[\\/]/i.test(decoded) || decoded.includes('\0')) {
      throw new Error(`Absolute and network asset paths are rejected: ${path}`);
    }
    return path;
  }

  function loadImage(path) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Asset could not be loaded: ${path}`));
      image.src = path;
    });
  }

  function imageSize(image) {
    return { w: image.naturalWidth || image.videoWidth || image.width, h: image.naturalHeight || image.videoHeight || image.height };
  }

  function normalizeRect(rect, iw, ih) {
    if (!rect) return { x: 0, y: 0, w: iw, h: ih };
    if (Array.isArray(rect)) rect = { x: rect[0], y: rect[1], w: rect[2], h: rect[3] };
    const rawW = finite(rect.w ?? rect.width, 1), rawH = finite(rect.h ?? rect.height, 1);
    const normalized = rect.normalized !== false && Math.max(Math.abs(finite(rect.x, 0)), Math.abs(finite(rect.y, 0)), Math.abs(rawW), Math.abs(rawH)) <= 1;
    const x = normalized ? finite(rect.x, 0) * iw : finite(rect.x, 0);
    const y = normalized ? finite(rect.y, 0) * ih : finite(rect.y, 0);
    const w = normalized ? rawW * iw : rawW;
    const h = normalized ? rawH * ih : rawH;
    if (w <= 0 || h <= 0) throw new Error('Crop width and height must be positive');
    const x0 = clamp(x, 0, iw - 1), y0 = clamp(y, 0, ih - 1);
    return { x: x0, y: y0, w: Math.min(w, iw - x0), h: Math.min(h, ih - y0) };
  }

  function normalizePoint(point, fallback = { x: 0.5, y: 0.5 }) {
    if (!point) return fallback;
    if (Array.isArray(point)) return { x: finite(point[0], fallback.x), y: finite(point[1], fallback.y) };
    return { x: finite(point.x, fallback.x), y: finite(point.y, fallback.y) };
  }

  function cameraFrames(scene) {
    const camera = scene && scene.camera;
    if (!camera) return [{ at: 0, zoom: 1, panX: 0, panY: 0 }];
    if (Array.isArray(camera)) return camera;
    if (Array.isArray(camera.keyframes)) return camera.keyframes;
    if (camera.from || camera.to) {
      const duration = Math.max(0.001, finite(scene.end, 1) - finite(scene.start, 0));
      return [Object.assign({ at: 0 }, camera.from || {}), Object.assign({ at: duration }, camera.to || camera.from || {})];
    }
    return [Object.assign({ at: 0 }, camera)];
  }

  function cameraAt(scene, local) {
    const frames = cameraFrames(scene).map((frame, index) => ({
      at: Number.isFinite(frame.p) ? clamp(frame.p) * Math.max(0.001, scene.end - scene.start) : Math.max(0, finite(frame.at, index)),
      zoom: Math.max(0.05, finite(frame.zoom ?? frame.scale, 1)),
      panX: finite(frame.panX ?? frame.x, 0), panY: finite(frame.panY ?? frame.y, 0),
      easing: frame.easing || 'easeInOut',
    })).sort((a, b) => a.at - b.at);
    if (!frames.length || local <= frames[0].at) return frames[0] || { zoom: 1, panX: 0, panY: 0 };
    let right = frames[frames.length - 1];
    if (local >= right.at) return right;
    let left = frames[0];
    for (let i = 1; i < frames.length; i++) if (local <= frames[i].at) { left = frames[i - 1]; right = frames[i]; break; }
    let p = progress(local, left.at, right.at - left.at);
    p = right.easing === 'linear' ? p : right.easing === 'easeOut' ? easeOut(p) : easeInOut(p);
    return { zoom: mix(left.zoom, right.zoom, p), panX: mix(left.panX, right.panX, p), panY: mix(left.panY, right.panY, p) };
  }

  function textTokens(text) {
    return String(text).match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*|\s+|./gu) || [];
  }

  function wrapLines(ctx, text, maxWidth) {
    const output = [];
    for (const paragraph of String(text ?? '').split('\n')) {
      if (!paragraph) { output.push(''); continue; }
      let line = '';
      for (const token of textTokens(paragraph)) {
        if (/^\s+$/.test(token) && !line) continue;
        const next = line + token;
        if (line && ctx.measureText(next.trimEnd()).width > maxWidth) {
          output.push(line.trimEnd()); line = /^\s+$/.test(token) ? '' : token;
        } else line = next;
      }
      if (line || !output.length) output.push(line.trimEnd());
    }
    return output;
  }

  function colorWithAlpha(color, alpha) {
    if (typeof color !== 'string' || color[0] !== '#') return color;
    let hex = color.slice(1);
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
    if (hex.length !== 6) return color;
    const n = parseInt(hex, 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${clamp(alpha)})`;
  }

  class Engine {
    constructor(config, api) {
      if (!config || typeof config !== 'object') throw new Error('STYLE_CONFIG is required');
      this.config = config;
      this.api = api;
      this.preview = config.preview === true;
      this.seed = config.seed ?? 20261223;
      this.width = Math.round(finite(config.width, 1080));
      this.height = Math.round(finite(config.height, 1920));
      this.outputWidth = Math.round(finite(config.outputWidth, this.width));
      this.outputHeight = Math.round(finite(config.outputHeight, this.height));
      this.duration = finite(config.duration, 12);
      if (![this.width, this.height, this.outputWidth, this.outputHeight].every(v => v > 0) || !(this.duration > 0)) {
        throw new Error('Canvas dimensions and duration must be positive');
      }
      if (!Array.isArray(config.scenes) || !config.scenes.length) throw new Error('STYLE_CONFIG.scenes must be nonempty');
      this.canvas = document.getElementById('stage');
      if (!this.canvas || this.canvas.tagName !== 'CANVAS') throw new Error('canvas#stage is required');
      this.canvas.width = this.outputWidth; this.canvas.height = this.outputHeight;
      this.canvas.style.aspectRatio = `${this.outputWidth} / ${this.outputHeight}`;
      this.ctx = this.canvas.getContext('2d', { alpha: false });
      this.layer = document.createElement('canvas'); this.layer.width = this.width; this.layer.height = this.height;
      this.layerCtx = this.layer.getContext('2d');
      this.assets = new Map();
      this.assetStatus = {};
      this.logo = null;
      this.logoPlaceholder = false;
      this.grain = this.makeGrain();
    }

    async load() {
      const required = Array.isArray(this.config.requiredAssets) ? this.config.requiredAssets : [];
      const seen = new Set();
      required.forEach((entry, index) => {
        const item = typeof entry === 'string' ? { path: entry } : Object.assign({}, entry);
        item.path = safeRelativePath(item.path || item.src);
        const tail = item.path.split('/').pop().split('.')[0];
        item.key = String(item.key || tail || `asset-${index + 1}`);
        item.required = item.required !== false;
        if (seen.has(item.key)) throw new Error(`Duplicate asset key: ${item.key}`);
        seen.add(item.key);
        this.assets.set(item.key, { key: item.key, path: item.path, required: item.required, description: item.description || '', image: null, placeholder: false });
        this.assetStatus[item.key] = { path: item.path, required: item.required, status: 'pending', placeholder: false };
      });
      this.validateAssetReferences(this.config.scenes);
      this.validateAssetReferences(this.config.cast || []);
      if (this.config.brand && this.config.brand.text != null && this.config.brand.text !== BRAND_TEXT) {
        throw new Error(`brand.text must be exactly ${BRAND_TEXT}`);
      }
      const logoPath = this.config.brand && this.config.brand.logo;
      if (logoPath != null && logoPath !== '') safeRelativePath(logoPath);
      if (!this.preview && !String(this.config.disclaimer || '').trim()) throw new Error('A production disclaimer is required');
      const fontReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
      const jobs = Array.from(this.assets.values()).map(record => this.loadAsset(record));
      if (logoPath) jobs.push(this.loadLogo(logoPath));
      await Promise.all([fontReady].concat(jobs));
      if (!this.preview) {
        for (const record of this.assets.values()) {
          if (record.placeholder || (record.required && !record.image)) throw new Error(`Preview placeholders are not accepted for production: ${record.path}`);
        }
        if (this.logoPlaceholder) throw new Error('A placeholder logo is not accepted for production');
      }
      return this.api;
    }

    validateAssetReferences(value) {
      const self = this;
      JSON.stringify(value, function (key, item) {
        if ((key === 'asset' || key === 'overlayAsset' || key === 'plate') && typeof item === 'string' && !self.assets.has(item)) {
          throw new Error(`Scene references unknown asset key: ${item}`);
        }
        return item;
      });
    }

    async loadAsset(record) {
      try {
        record.image = await loadImage(record.path);
        this.assetStatus[record.key].status = 'loaded';
      } catch (error) {
        if (!this.preview && record.required) throw error;
        if (this.preview) {
          record.image = this.makePlaceholder(record);
          record.placeholder = true;
          this.assetStatus[record.key].status = 'example-placeholder';
          this.assetStatus[record.key].placeholder = true;
        } else this.assetStatus[record.key].status = 'missing-optional';
      }
    }

    async loadLogo(path) {
      try { this.logo = await loadImage(path); }
      catch (error) {
        if (!this.preview) throw error;
        this.logoPlaceholder = true;
      }
    }

    makePlaceholder(record) {
      const canvas = document.createElement('canvas'); canvas.width = 1080; canvas.height = 1440;
      const ctx = canvas.getContext('2d');
      const hue = Math.floor(hash(`${this.seed}:${record.key}:hue`) * 360);
      const gradient = ctx.createLinearGradient(0, 0, 1080, 1440);
      gradient.addColorStop(0, `hsl(${hue},34%,25%)`); gradient.addColorStop(1, `hsl(${(hue + 50) % 360},42%,64%)`);
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1080, 1440);
      ctx.strokeStyle = 'rgba(255,255,255,.17)'; ctx.lineWidth = 2;
      for (let i = -1440; i < 1800; i += 70) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 1440, 1440); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 14; ctx.strokeRect(34, 34, 1012, 1372);
      ctx.fillStyle = 'rgba(10,12,18,.16)';
      for (let i = 0; i < 7; i++) {
        ctx.beginPath(); ctx.arc(180 + (i % 3) * 360, 300 + Math.floor(i / 3) * 410, 105 + (i % 2) * 55, 0, TAU); ctx.fill();
      }
      /* Text is drawn by drawPreviewAssetLane after scene copy, in a style-specific
       * reserved lane. Keeping long labels out of the source image prevents cover
       * crops from clipping them and prevents rain/fog/quote text collisions. */
      return canvas;
    }

    makeGrain() {
      const canvas = document.createElement('canvas'); canvas.width = canvas.height = 192;
      const ctx = canvas.getContext('2d'), data = ctx.createImageData(192, 192);
      for (let y = 0; y < 192; y++) for (let x = 0; x < 192; x++) {
        const i = (y * 192 + x) * 4, v = Math.floor(hash(`${this.seed}:grain:${x}:${y}`) * 255);
        data.data[i] = data.data[i + 1] = data.data[i + 2] = v; data.data[i + 3] = 42;
      }
      ctx.putImageData(data, 0, 0); return canvas;
    }

    image(ref) {
      if (ref && ref.image) return ref.image;
      const record = this.assets.get(ref);
      if (!record || !record.image) throw new Error(`Image asset is unavailable: ${ref}`);
      return record.image;
    }

    resetLayer() {
      const ctx = this.layerCtx;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.filter = 'none'; ctx.clearRect(0, 0, this.width, this.height); ctx.imageSmoothingEnabled = true;
      return ctx;
    }

    drawPlate(ref, dest, scene, local, options = {}) {
      const image = this.image(ref), ctx = this.ctx;
      const size = imageSize(image), crop = normalizeRect(options.crop || scene.crop, size.w, size.h);
      const camera = cameraAt(scene, local);
      const focal = normalizePoint(options.focal || scene.focal);
      const fx = (Math.abs(focal.x) <= 1 ? focal.x * size.w : focal.x);
      const fy = (Math.abs(focal.y) <= 1 ? focal.y * size.h : focal.y);
      ctx.save();
      roundedRect(ctx, dest.x, dest.y, dest.w, dest.h, finite(options.radius, 0)); ctx.clip();
      if (options.fit === 'contain') {
        const scale = Math.min(dest.w / crop.w, dest.h / crop.h) * camera.zoom;
        const dw = crop.w * scale, dh = crop.h * scale;
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(image, crop.x, crop.y, crop.w, crop.h, dest.x + (dest.w - dw) / 2 + camera.panX * dest.w * 0.15,
          dest.y + (dest.h - dh) / 2 + camera.panY * dest.h * 0.15, dw, dh);
      } else {
        const aspect = dest.w / dest.h;
        let sw = crop.w, sh = sw / aspect;
        if (sh > crop.h) { sh = crop.h; sw = sh * aspect; }
        sw = Math.min(crop.w, sw / camera.zoom); sh = Math.min(crop.h, sh / camera.zoom);
        const minCx = crop.x + sw / 2, maxCx = crop.x + crop.w - sw / 2;
        const minCy = crop.y + sh / 2, maxCy = crop.y + crop.h - sh / 2;
        let cx = clamp(fx, minCx, Math.max(minCx, maxCx));
        let cy = clamp(fy, minCy, Math.max(minCy, maxCy));
        cx = clamp(cx + camera.panX * Math.max(0, (crop.w - sw) / 2), minCx, Math.max(minCx, maxCx));
        cy = clamp(cy + camera.panY * Math.max(0, (crop.h - sh) / 2), minCy, Math.max(minCy, maxCy));
        ctx.imageSmoothingEnabled = options.pixelated !== true;
        ctx.drawImage(image, cx - sw / 2, cy - sh / 2, sw, sh, dest.x, dest.y, dest.w, dest.h);
      }
      ctx.restore();
    }

    drawTransitionPlate(scene, index, local, dest, options = {}) {
      const ctx = this.ctx, transition = finite(scene.transition, 0.65);
      const previous = this.config.scenes[index - 1];
      if (previous && previous.asset && local < transition) {
        this.drawPlate(previous.asset, dest, previous, Math.max(0, previous.end - previous.start), options);
        ctx.save(); ctx.globalAlpha = easeInOut(progress(local, 0, transition));
        this.drawPlate(scene.asset, dest, scene, local, options); ctx.restore();
      } else this.drawPlate(scene.asset, dest, scene, local, options);
    }

    grainOverlay(alpha = 0.08, composite = 'soft-light') {
      const ctx = this.ctx; ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = composite;
      const pattern = ctx.createPattern(this.grain, 'repeat'); ctx.fillStyle = pattern; ctx.fillRect(0, 0, this.width, this.height); ctx.restore();
    }

    paper(color = '#eee6d7') {
      this.ctx.fillStyle = color; this.ctx.fillRect(0, 0, this.width, this.height);
      const ctx = this.ctx; ctx.save(); ctx.strokeStyle = 'rgba(80,60,40,.055)'; ctx.lineWidth = 1;
      for (let i = 0; i < 100; i++) {
        const x = hash(`${this.seed}:fiber:x:${i}`) * this.width, y = hash(`${this.seed}:fiber:y:${i}`) * this.height;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20 + hash(`fiber:l:${i}`) * 90, y + (hash(`fiber:d:${i}`) - 0.5) * 8); ctx.stroke();
      }
      ctx.restore(); this.grainOverlay(0.12);
    }

    sceneAt(t) {
      let index = this.config.scenes.findIndex((scene, i) => t >= scene.start && (t < scene.end || i === this.config.scenes.length - 1));
      if (index < 0) index = t < this.config.scenes[0].start ? 0 : this.config.scenes.length - 1;
      return { scene: this.config.scenes[index], index };
    }

    anchor(name, scene, fallback) {
      const defaults = {
        title: [0.08, 0.15], subtitle: [0.08, 0.205], caption: [0.5, 0.835],
        quote: [0.5, 0.59], fog: [0.5, 0.62], center: [0.5, 0.5], lowerLeft: [0.08, 0.77],
      };
      const table = Object.assign({}, this.config.anchors || {}, scene.anchors || {});
      const point = table[name] || fallback || defaults[name] || defaults.center;
      const p = normalizePoint(point);
      return { x: Math.abs(p.x) <= 1 ? p.x * this.width : p.x, y: Math.abs(p.y) <= 1 ? p.y * this.height : p.y };
    }

    drawTextLayer(layer, scene, local, forcedText) {
      const ctx = this.ctx;
      const from = finite(layer.from ?? layer.start, 0), to = finite(layer.to ?? layer.end, scene.end - scene.start + 1);
      if (local < from || local > to) return;
      const p = easeOut(progress(local, from, finite(layer.revealDuration, 0.75)));
      const point = layer.at ? this.anchor('custom', Object.assign({}, scene, { anchors: { custom: layer.at } })) : this.anchor(layer.anchor || 'center', scene);
      const size = finite(layer.size, 52), family = layer.family || FONT, weight = layer.weight || 700;
      const maxWidth = finite(layer.maxWidth, 0.84) <= 1 ? finite(layer.maxWidth, 0.84) * this.width : finite(layer.maxWidth, 0.84);
      let value = String(forcedText ?? layer.text ?? '');
      const reveal = layer.reveal || 'fade';
      if (reveal === 'typewriter') value = Array.from(value).slice(0, Math.floor(Array.from(value).length * p)).join('');
      ctx.save(); ctx.font = `${weight} ${size}px ${family}`; ctx.textBaseline = layer.baseline || 'alphabetic';
      ctx.textAlign = layer.align || 'left'; ctx.fillStyle = layer.color || '#ffffff';
      const lines = wrapLines(ctx, value, maxWidth), lineHeight = finite(layer.lineHeight, 1.35) * size;
      const totalHeight = lines.length * lineHeight;
      let x = point.x, y = point.y;
      if (layer.valign === 'middle') y -= totalHeight / 2;
      if (layer.box) {
        const measured = Math.min(maxWidth, Math.max(1, ...lines.map(line => ctx.measureText(line).width)));
        const left = ctx.textAlign === 'center' ? x - measured / 2 : ctx.textAlign === 'right' ? x - measured : x;
        ctx.fillStyle = layer.box === true ? 'rgba(0,0,0,.62)' : layer.box;
        roundedRect(ctx, left - 24, y - size - 18, measured + 48, totalHeight + 32, finite(layer.boxRadius, 12)); ctx.fill();
        ctx.fillStyle = layer.color || '#ffffff';
      }
      ctx.globalAlpha = reveal === 'fade' || reveal === 'develop' ? p * finite(layer.opacity, 1) : finite(layer.opacity, 1);
      if (reveal === 'develop') ctx.filter = `blur(${(1 - p) * 12}px) contrast(${0.65 + p * 0.35})`;
      if (reveal === 'fade' || reveal === 'develop') y += (1 - p) * finite(layer.rise, 20);
      if ((reveal === 'wipe' || reveal === 'brush') && ctx.textAlign !== 'left') {
        /* Wipes still use the configured alignment; clipping is centered around the text block. */
        const measured = Math.max(...lines.map(line => ctx.measureText(line).width), 1);
        const left = ctx.textAlign === 'center' ? x - measured / 2 : x - measured;
        ctx.beginPath(); ctx.rect(left - 12, y - size * 1.5, (measured + 30) * p, totalHeight + size * 2); ctx.clip();
      } else if ((reveal === 'wipe' || reveal === 'brush') && ctx.textAlign === 'left') {
        ctx.beginPath(); ctx.rect(x - 10, y - size * 1.5, (maxWidth + 24) * p, totalHeight + size * 2); ctx.clip();
      }
      if (layer.stroke) { ctx.strokeStyle = layer.stroke; ctx.lineWidth = finite(layer.strokeWidth, 3); }
      lines.forEach((line, index) => {
        if (layer.stroke) ctx.strokeText(line, x, y + index * lineHeight, maxWidth);
        ctx.fillText(line, x, y + index * lineHeight, maxWidth);
      });
      ctx.restore();
    }

    drawNarrative(scene, local) {
      const theme = this.config.theme || {};
      if (scene.title) this.drawTextLayer({ text: scene.title, anchor: scene.titleAnchor || 'title', from: 0.12,
        size: finite(scene.titleSize, 58), maxWidth: finite(scene.titleWidth, 0.86), color: scene.titleColor || theme.text || '#fff',
        family: scene.titleFamily || theme.titleFamily || FONT, weight: 750, reveal: scene.titleReveal || 'fade',
        align: scene.titleAlign || (scene.titleAnchor === 'quote' ? 'center' : 'left'), box: scene.titleBox || null,
        stroke: scene.titleStroke || null }, scene, local);
      if (scene.subtitle) this.drawTextLayer({ text: scene.subtitle, anchor: scene.subtitleAnchor || 'subtitle', from: 0.35,
        size: finite(scene.subtitleSize, 32), maxWidth: 0.82, color: scene.subtitleColor || theme.muted || 'rgba(255,255,255,.76)',
        family: theme.bodyFamily || FONT, weight: 500, reveal: 'fade', align: scene.subtitleAlign || 'left' }, scene, local);
      if (scene.caption) this.drawTextLayer({ text: scene.caption, anchor: scene.captionAnchor || 'caption', from: finite(scene.captionFrom, 0.6),
        size: finite(scene.captionSize, 38), maxWidth: finite(scene.captionWidth, 0.86), color: scene.captionColor || theme.text || '#fff',
        family: scene.captionFamily || theme.bodyFamily || FONT, weight: 600, reveal: scene.captionReveal || 'fade',
        align: 'center', box: scene.captionBox === undefined ? 'rgba(0,0,0,.55)' : scene.captionBox,
        revealDuration: finite(scene.captionRevealDuration, 0.8) }, scene, local);
      for (const layer of scene.texts || []) this.drawTextLayer(layer, scene, local);
    }

    drawPreviewAssetLane() {
      if (!this.preview) return;
      const placeholders = Object.keys(this.assetStatus).filter(key => this.assetStatus[key].placeholder);
      if (!placeholders.length) return;
      const ctx = this.ctx, style = this.config.style;
      let lane = { x: 100, y: 478, w: 880, h: 78 };
      if (style === 'iso') lane = { x: 80, y: 1450, w: 920, h: 78 };
      if (style === 'ai-drama' || style === 'warm-anime') lane = { x: 90, y: 1190, w: 900, h: 78 };
      if (Array.isArray(this.config.previewLane)) {
        const p = this.config.previewLane;
        lane = { x: p[0] * this.width, y: p[1] * this.height, w: p[2] * this.width, h: p[3] * this.height };
      }
      const shown = placeholders.slice(0, 2).join(' · ');
      const suffix = placeholders.length > 2 ? ` +${placeholders.length - 2}` : '';
      const lines = [
        { text: 'EXAMPLE ASSETS • NOT FOR PRODUCTION', size: 22, weight: 800, color: '#fff3d6' },
        { text: `placeholder: ${shown}${suffix}`, size: 18, weight: 600, color: '#ffffff' },
      ];
      ctx.save();
      ctx.fillStyle = 'rgba(70,18,20,.94)'; roundedRect(ctx, lane.x, lane.y, lane.w, lane.h, 12); ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,158,.9)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      lines.forEach((line, index) => {
        let size = line.size;
        ctx.font = `${line.weight} ${size}px ${FONT}`;
        while (size > 12 && ctx.measureText(line.text).width > lane.w - 34) {
          size -= 1; ctx.font = `${line.weight} ${size}px ${FONT}`;
        }
        ctx.fillStyle = line.color;
        ctx.fillText(line.text, lane.x + lane.w / 2, lane.y + (index === 0 ? 26 : 57), lane.w - 34);
      });
      ctx.restore();
    }

    drawBrand() {
      const ctx = this.ctx, brand = this.config.brand || {};
      const fontSize = finite(brand.fontSize, 30), iconH = finite(brand.logoHeight, 52);
      ctx.save(); ctx.font = `800 ${fontSize}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      const textW = ctx.measureText(BRAND_TEXT).width;
      const iconW = this.logo ? Math.min(92, iconH * imageSize(this.logo).w / imageSize(this.logo).h) : iconH;
      const totalW = iconW + 14 + textW, margin = finite(brand.margin, 40), top = finite(brand.top, 126);
      const x = this.width - margin - totalW, y = top;
      ctx.fillStyle = brand.background || 'rgba(12,14,20,.76)'; roundedRect(ctx, x - 18, y - 14, totalW + 36, iconH + 28, 14); ctx.fill();
      if (this.logo) ctx.drawImage(this.logo, x, y, iconW, iconH);
      else {
        ctx.fillStyle = brand.markBackground || '#d4ad68'; roundedRect(ctx, x, y, iconH, iconH, 10); ctx.fill();
        ctx.fillStyle = '#15120e'; ctx.textAlign = 'center'; ctx.font = `900 ${iconH * 0.58}px ${FONT}`;
        ctx.fillText(brand.mark || 'A', x + iconH / 2, y + iconH / 2 + 1);
      }
      ctx.fillStyle = brand.color || '#ffffff'; ctx.textAlign = 'left'; ctx.font = `800 ${fontSize}px ${FONT}`;
      ctx.fillText(BRAND_TEXT, x + iconW + 14, y + iconH / 2 + 1);
      ctx.restore();

      const disclaimer = String(this.config.disclaimer || 'EXAMPLE ONLY • NOT FOR PRODUCTION');
      ctx.save(); ctx.font = `600 ${finite(brand.disclaimerSize, 25)}px ${FONT}`;
      const maxW = this.width - 100, lines = wrapLines(ctx, disclaimer, maxW - 42);
      const lineH = finite(brand.disclaimerSize, 25) * 1.4, boxH = lines.length * lineH + 24;
      const bottom = finite(brand.disclaimerBottom, 62), boxY = this.height - bottom - boxH;
      ctx.fillStyle = brand.disclaimerBackground || 'rgba(10,12,18,.8)'; roundedRect(ctx, 50, boxY, maxW, boxH, 12); ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = brand.disclaimerColor || '#f5f1e8';
      lines.forEach((line, i) => ctx.fillText(line, this.width / 2, boxY + 12 + lineH * (i + 0.5)));
      ctx.restore();

      if (this.preview) {
        ctx.save(); ctx.fillStyle = 'rgba(126,24,24,.9)'; roundedRect(ctx, 40, 126, 314, 48, 9); ctx.fill();
        ctx.fillStyle = '#fff4dc'; ctx.font = `800 21px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('PREVIEW • EXAMPLE ASSETS', 197, 150); ctx.restore();
      }
    }

    async render(time) {
      await this.api.ready;
      if (!Number.isFinite(Number(time))) throw new Error('render(t) requires a finite time in seconds');
      const t = Math.round(clamp(Number(time), 0, this.duration) * 1000000) / 1000000;
      const found = this.sceneAt(t), scene = found.scene;
      const local = clamp(t - finite(scene.start, 0), 0, Math.max(0, finite(scene.end, this.duration) - finite(scene.start, 0)));
      const env = { scene, index: found.index, t, local, duration: scene.end - scene.start, p: progress(local, 0, scene.end - scene.start) };
      const ctx = this.ctx, sx = this.outputWidth / this.width, sy = this.outputHeight / this.height;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.filter = 'none'; ctx.clearRect(0, 0, this.outputWidth, this.outputHeight);
      ctx.setLineDash([]); ctx.lineDashOffset = 0; ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
      ctx.setTransform(sx, 0, 0, sy, 0, 0); ctx.imageSmoothingEnabled = true; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      ctx.fillStyle = (this.config.theme && this.config.theme.background) || '#11131a'; ctx.fillRect(0, 0, this.width, this.height);
      const renderer = RENDERERS[this.config.style];
      if (!renderer) throw new Error(`Unsupported plate style: ${this.config.style}`);
      renderer(this, env);
      if (scene.defaults !== false) this.drawNarrative(scene, local);
      else for (const layer of scene.texts || []) this.drawTextLayer(layer, scene, local);
      this.drawPreviewAssetLane();
      this.drawBrand();
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.restore();
    }
  }

  function fillGradient(E, stops, vertical = true) {
    const gradient = vertical ? E.ctx.createLinearGradient(0, 0, 0, E.height) : E.ctx.createLinearGradient(0, 0, E.width, E.height);
    stops.forEach(stop => gradient.addColorStop(stop[0], stop[1]));
    E.ctx.fillStyle = gradient; E.ctx.fillRect(0, 0, E.width, E.height);
  }

  function drawRain(E, env) {
    const { scene, index, local, t } = env, ctx = E.ctx;
    E.drawTransitionPlate(scene, index, local, { x: 0, y: 0, w: E.width, h: E.height }, { radius: 0 });
    const fog = ctx.createLinearGradient(0, 250, 0, 1550);
    fog.addColorStop(0, 'rgba(175,198,215,.02)'); fog.addColorStop(0.58, 'rgba(175,198,215,.20)'); fog.addColorStop(1, 'rgba(15,30,45,.24)');
    ctx.fillStyle = fog; ctx.fillRect(0, 0, E.width, E.height);
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 95; i++) {
      const speed = 480 + hash(`${E.seed}:rain:s:${i}`) * 760;
      const x = (hash(`${E.seed}:rain:x:${i}`) * 1240 + t * (18 + hash(`rain:w:${i}`) * 25)) % 1240 - 80;
      const y = (hash(`${E.seed}:rain:y:${i}`) * 2100 + t * speed) % 2100 - 100;
      const len = 20 + hash(`${E.seed}:rain:l:${i}`) * 95;
      ctx.strokeStyle = `rgba(210,232,245,${0.12 + hash(`rain:a:${i}`) * 0.34})`; ctx.lineWidth = 1 + hash(`rain:lw:${i}`) * 3;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - 4, y + len * 0.35, x + 8, y + len * 0.7, x + 2, y + len); ctx.stroke();
      if (i % 8 === 0) { ellipsePath(ctx, x + 2, y + len, 4, 9); ctx.stroke(); }
    }
    ctx.restore();
    if (scene.fogText) {
      const layer = E.resetLayer(), p = easeOut(progress(local, finite(scene.fogFrom, 0.6), 1.4));
      const at = E.anchor('fog', scene), text = scene.fogText;
      layer.fillStyle = 'rgba(205,219,224,.22)'; layer.fillRect(80, 400, 920, 750);
      layer.font = `600 ${finite(scene.fogSize, 68)}px ${HAND}`; layer.textAlign = 'center'; layer.textBaseline = 'middle';
      const lines = wrapLines(layer, text, 790);
      layer.globalCompositeOperation = 'destination-out';
      layer.save(); layer.beginPath(); layer.rect(100, at.y - 180, 880 * p, 400); layer.clip();
      lines.forEach((line, i) => { layer.lineWidth = 8; layer.strokeStyle = '#000'; layer.strokeText(line, at.x, at.y + (i - (lines.length - 1) / 2) * 90); });
      layer.restore(); ctx.drawImage(E.layer, 0, 0);
      ctx.save(); ctx.globalAlpha = 0.32 * p; ctx.fillStyle = '#edf5f4'; ctx.font = layer.font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      lines.forEach((line, i) => ctx.fillText(line, at.x, at.y + (i - (lines.length - 1) / 2) * 90)); ctx.restore();
    }
    E.grainOverlay(0.07);
  }

  function drawAnisky(E, env) {
    const { scene, index, local, t } = env, ctx = E.ctx;
    E.drawTransitionPlate(scene, index, local, { x: 0, y: 0, w: E.width, h: E.height });
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 7; i++) {
      const baseX = 80 + i * 165 + Math.sin(t * 0.22 + i) * 35;
      const gradient = ctx.createLinearGradient(baseX, 100, baseX + 360, 1400);
      gradient.addColorStop(0, 'rgba(255,246,196,.22)'); gradient.addColorStop(1, 'rgba(255,246,196,0)');
      ctx.fillStyle = gradient; ctx.beginPath(); ctx.moveTo(baseX, 80); ctx.lineTo(baseX + 65, 80);
      ctx.lineTo(baseX + 480, 1450); ctx.lineTo(baseX + 230, 1450); ctx.closePath(); ctx.fill();
    }
    const meteorEvents = scene.meteors || [{ at: 1.2, x: 0.15, y: 0.26 }, { at: 2.8, x: 0.55, y: 0.22 }];
    meteorEvents.forEach((meteor, i) => {
      const age = local - meteor.at; if (age < 0 || age > 1.15) return;
      const p = age / 1.15, x = (meteor.x + p * 0.42) * E.width, y = (meteor.y + p * 0.2) * E.height;
      const tail = ctx.createLinearGradient(x - 330, y - 170, x, y);
      tail.addColorStop(0, 'rgba(255,255,255,0)'); tail.addColorStop(1, `rgba(255,252,224,${Math.sin(p * Math.PI)})`);
      ctx.strokeStyle = tail; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 330, y - 170); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = '#fffde8'; ellipsePath(ctx, x, y, 7, 7); ctx.fill();
    });
    ctx.restore();
    fillLowerShade(E, 1040, 'rgba(20,29,65,.72)');
  }

  function fillLowerShade(E, start, color) {
    const gradient = E.ctx.createLinearGradient(0, start, 0, E.height);
    gradient.addColorStop(0, 'rgba(0,0,0,0)'); gradient.addColorStop(1, color);
    E.ctx.fillStyle = gradient; E.ctx.fillRect(0, start, E.width, E.height - start);
  }

  function blobPath(ctx, cx, cy, rx, ry, seed, points = 32) {
    ctx.beginPath();
    for (let i = 0; i <= points; i++) {
      const a = i / points * TAU, wobble = 0.91 + hash(`${seed}:${i % points}`) * 0.16;
      const x = cx + Math.cos(a) * rx * wobble, y = cy + Math.sin(a) * ry * wobble;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawWatercolor(E, env) {
    const { scene, local, index } = env, ctx = E.ctx;
    E.paper('#f3eee2');
    const bloom = easeOut(progress(local, 0.05, 1.45)), cx = 540, cy = 820;
    for (let i = 0; i < 8; i++) {
      const angle = hash(`${E.seed}:bloom:a:${index}:${i}`) * TAU;
      const x = cx + Math.cos(angle) * (330 + i * 15), y = cy + Math.sin(angle) * (430 + i * 11);
      ctx.fillStyle = colorWithAlpha((E.config.theme && E.config.theme.pigment) || '#7799bb', 0.025 + bloom * 0.025);
      ellipsePath(ctx, x, y, (95 + i * 9) * bloom, (120 + i * 8) * bloom); ctx.fill();
    }
    ctx.save(); blobPath(ctx, cx, cy, 455 * bloom, 590 * bloom, `${E.seed}:blob:${index}`); ctx.clip();
    ctx.globalAlpha = 0.25 + bloom * 0.75; ctx.filter = `blur(${(1 - bloom) * 18}px) saturate(${0.65 + bloom * 0.35})`;
    E.drawPlate(scene.asset, { x: 55, y: 190, w: 970, h: 1240 }, scene, local);
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = colorWithAlpha((E.config.theme && E.config.theme.pigment) || '#6c83a5', 0.09 + i * 0.025);
      ctx.lineWidth = 5 - i; blobPath(ctx, cx + i * 2, cy - i * 2, (454 + i * 5) * bloom, (588 + i * 4) * bloom, `${E.seed}:edge:${index}:${i}`); ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 36; i++) {
      const x = 60 + hash(`${E.seed}:splash:x:${index}:${i}`) * 960, y = 240 + hash(`${E.seed}:splash:y:${index}:${i}`) * 1180;
      ctx.fillStyle = colorWithAlpha((E.config.theme && E.config.theme.pigment) || '#6889a5', 0.05 + hash(`splash:a:${i}`) * 0.09);
      ellipsePath(ctx, x, y, (2 + hash(`splash:r:${i}`) * 9) * bloom, (2 + hash(`splash:r2:${i}`) * 7) * bloom); ctx.fill();
    }
  }

  function drawInstant(E, env) {
    const { scene, local, index } = env, ctx = E.ctx;
    E.paper('#d9d1c4');
    ctx.fillStyle = 'rgba(45,40,35,.08)';
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(160 + i * 350, 380 + i * 270); ctx.rotate((i - 1) * 0.12); ctx.fillRect(-150, -180, 300, 360); ctx.restore(); }
    const develop = easeOut(progress(local, 0.2, 1.65));
    const rotation = scene.rotation || { from: -5 + index * 3, to: -2 + index * 2 };
    const degrees = mix(finite(rotation.from, -4), finite(rotation.to, 2), easeInOut(progress(local, 0, env.duration)));
    const enter = easeOut(progress(local, 0, 0.6));
    ctx.save(); ctx.translate(540, 830 + (1 - enter) * 170); ctx.rotate(degrees * Math.PI / 180);
    ctx.shadowColor = 'rgba(28,20,15,.28)'; ctx.shadowBlur = 35; ctx.shadowOffsetY = 24;
    ctx.fillStyle = '#f8f5ec'; ctx.fillRect(-435, -610, 870, 1190); ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#e5e0d7'; ctx.fillRect(-385, -560, 770, 850);
    ctx.save(); ctx.globalAlpha = develop; ctx.filter = `contrast(${0.45 + develop * 0.55}) saturate(${0.2 + develop * 0.8}) brightness(${1.35 - develop * 0.35})`;
    E.drawPlate(scene.asset, { x: -385, y: -560, w: 770, h: 850 }, scene, local); ctx.restore();
    if (develop < 0.98) { ctx.fillStyle = `rgba(248,245,236,${1 - develop})`; ctx.fillRect(-385, -560, 770, 850); }
    ctx.fillStyle = '#34312d'; ctx.font = `500 48px ${HAND}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const caption = Array.from(scene.handwritten || scene.caption || '').slice(0, Math.floor(Array.from(scene.handwritten || scene.caption || '').length * easeOut(progress(local, 0.85, 1.2)))).join('');
    wrapLines(ctx, caption, 730).slice(0, 2).forEach((line, i) => ctx.fillText(line, 0, 390 + i * 62));
    ctx.fillStyle = 'rgba(230,220,185,.65)'; ctx.fillRect(-160, -645, 320, 64); ctx.restore();
    if (scene.title) E.drawTextLayer({ text: scene.title, anchor: 'title', from: 0.2, size: 44, color: '#3e3934', maxWidth: 0.84, reveal: 'fade' }, scene, local);
  }

  function drawCalligraphy(E, env) {
    const { scene, index, local, t } = env, ctx = E.ctx;
    fillGradient(E, [[0, '#111821'], [0.55, '#25313a'], [1, '#11171c']]);
    ctx.save(); ctx.globalAlpha = 0.76; E.drawTransitionPlate(scene, index, local, { x: 0, y: 0, w: E.width, h: E.height }); ctx.restore();
    for (let i = 0; i < 130; i++) {
      const x = hash(`${E.seed}:star:x:${i}`) * E.width, y = hash(`${E.seed}:star:y:${i}`) * 1050;
      const pulse = 0.25 + 0.65 * Math.abs(Math.sin(t * (0.3 + hash(`star:s:${i}`)) + i));
      ctx.fillStyle = `rgba(244,231,190,${pulse})`; const r = 0.8 + hash(`star:r:${i}`) * 2.6;
      ellipsePath(ctx, x, y, r, r); ctx.fill();
      if (i % 17 === 0) { ctx.strokeStyle = `rgba(244,231,190,${pulse * 0.5})`; ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.moveTo(x, y - 9); ctx.lineTo(x, y + 9); ctx.stroke(); }
    }
    if (scene.overlayAsset) {
      ctx.save(); ctx.globalAlpha = easeOut(progress(local, 0.2, 1.1));
      E.drawPlate(scene.overlayAsset, { x: 245, y: 780, w: 590, h: 650 }, scene, local, { fit: 'contain', focal: [0.5, 0.5] }); ctx.restore();
    }
    fillLowerShade(E, 920, 'rgba(5,8,11,.88)');
    if (scene.quote) E.drawTextLayer({ text: scene.quote, anchor: 'quote', from: 0.45, revealDuration: 1.6,
      size: finite(scene.quoteSize, 72), maxWidth: 0.84, color: '#eee4cd', family: HAND, weight: 500,
      align: 'center', reveal: 'brush', stroke: 'rgba(238,228,205,.12)', strokeWidth: 8 }, scene, local);
    E.grainOverlay(0.1);
  }

  function drawRoughFrame(E, rect, seed, color) {
    const ctx = E.ctx; ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const off = (hash(`${seed}:rough:${i}`) - 0.5) * 8;
      ctx.strokeRect(rect.x + off, rect.y - off * 0.4, rect.w - off * 0.5, rect.h + off * 0.35);
    }
    ctx.restore();
  }

  function drawDiagram(E, diagram, rect, local, relationship) {
    if (!diagram) return;
    const ctx = E.ctx, nodes = diagram.nodes || [], links = diagram.links || [];
    const points = nodes.map((node, i) => {
      const p = normalizePoint(node.at || [0.5, (i + 1) / (nodes.length + 1)]);
      return { node, x: rect.x + p.x * rect.w, y: rect.y + p.y * rect.h };
    });
    ctx.save(); ctx.lineWidth = relationship ? 4 : 3; ctx.strokeStyle = relationship ? '#aa796f' : '#777169';
    links.forEach((link, i) => {
      const a = points[link.from], b = points[link.to]; if (!a || !b) return;
      const p = easeOut(progress(local, finite(link.fromTime, 0.55 + i * 0.18), 0.65));
      ctx.globalAlpha = p; ctx.beginPath(); ctx.moveTo(a.x, a.y);
      ctx.bezierCurveTo(mix(a.x, b.x, 0.45), a.y - 45, mix(a.x, b.x, 0.55), b.y + 45, mix(a.x, b.x, p), mix(a.y, b.y, p)); ctx.stroke();
      if (link.label && p > 0.7) {
        ctx.fillStyle = '#665b59'; ctx.font = `500 24px ${FONT}`; ctx.textAlign = 'center';
        ctx.fillText(link.label, (a.x + b.x) / 2, (a.y + b.y) / 2 - 14);
      }
    });
    points.forEach((point, i) => {
      const p = easeOut(progress(local, 0.3 + i * 0.18, 0.55)); ctx.globalAlpha = p;
      const w = finite(point.node.width, relationship ? 215 : 190), h = finite(point.node.height, 92);
      ctx.fillStyle = point.node.color || (relationship ? '#f4d9cb' : '#e8ddc9');
      roundedRect(ctx, point.x - w / 2, point.y - h / 2, w, h, relationship ? 42 : 14); ctx.fill();
      ctx.strokeStyle = relationship ? '#9a716c' : '#756e63'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#403a38'; ctx.font = `650 ${finite(point.node.size, 29)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      wrapLines(ctx, point.node.text || point.node.name || '', w - 24).slice(0, 2).forEach((line, lineIndex) => ctx.fillText(line, point.x, point.y + (lineIndex - 0.25) * 33));
    });
    ctx.restore();
  }

  function drawStory(E, env) {
    const { scene, local, index } = env, ctx = E.ctx, pastel = E.config.style === 'pastel-storybook';
    E.paper(pastel ? '#eee2e6' : '#e9e2d4');
    if (pastel) {
      const wash = ctx.createRadialGradient(250, 400, 20, 450, 800, 950);
      wash.addColorStop(0, 'rgba(248,204,175,.5)'); wash.addColorStop(0.55, 'rgba(196,174,214,.26)'); wash.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = wash; ctx.fillRect(0, 0, E.width, E.height);
    }
    const picture = { x: 85, y: 320, w: 910, h: 720 };
    ctx.save(); ctx.shadowColor = 'rgba(75,52,50,.16)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12;
    ctx.fillStyle = pastel ? '#f8eee9' : '#f3eddf'; roundedRect(ctx, picture.x - 18, picture.y - 18, picture.w + 36, picture.h + 36, pastel ? 46 : 18); ctx.fill(); ctx.restore();
    E.drawPlate(scene.asset, picture, scene, local, { radius: pastel ? 34 : 12 });
    drawRoughFrame(E, picture, `${E.seed}:story:${index}`, pastel ? '#987e91' : '#776f62');
    ctx.save(); ctx.globalAlpha = pastel ? 0.12 : 0.18; ctx.strokeStyle = pastel ? '#8d6f8e' : '#675f55'; ctx.lineWidth = 1;
    for (let i = 0; i < 85; i++) {
      const x = 80 + hash(`${E.seed}:hatch:x:${index}:${i}`) * 920, y = 310 + hash(`hatch:y:${i}`) * 740;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 18 + hash(`hatch:l:${i}`) * 32, y - 12); ctx.stroke();
    }
    ctx.restore();
    const mode = scene.mode || E.config.mode || (pastel ? 'relationships' : 'lyrics');
    if (mode === 'diagram' || mode === 'relationships') {
      drawDiagram(E, scene.diagram || scene.relationships, { x: 90, y: 1080, w: 900, h: 400 }, local, mode === 'relationships');
    } else {
      const lyrics = scene.lyrics || [];
      let active = null;
      lyrics.forEach(line => { if (local >= finite(line.from, 0) && local <= finite(line.to, env.duration)) active = line; });
      if (!active && lyrics.length) active = lyrics[0];
      if (active) {
        ctx.save(); ctx.fillStyle = pastel ? 'rgba(250,239,237,.9)' : 'rgba(242,234,216,.9)'; roundedRect(ctx, 90, 1120, 900, 300, 28); ctx.fill();
        E.drawTextLayer({ text: active.text, at: [0.5, 0.645], from: finite(active.from, 0), to: finite(active.to, env.duration),
          size: 48, maxWidth: 0.76, color: pastel ? '#634f61' : '#4e4941', family: HAND, weight: 500,
          align: 'center', reveal: 'typewriter', revealDuration: Math.max(0.3, (active.to - active.from) * 0.55) }, scene, local);
        ctx.restore();
      }
    }
  }

  function drawGoldCinema(E, env) {
    const { scene, index, local } = env, ctx = E.ctx;
    E.drawTransitionPlate(scene, index, local, { x: 0, y: 0, w: E.width, h: E.height });
    ctx.fillStyle = 'rgba(4,5,7,.47)'; ctx.fillRect(0, 0, E.width, E.height);
    const glow = ctx.createRadialGradient(850, 450, 0, 850, 450, 800);
    glow.addColorStop(0, 'rgba(213,170,82,.22)'); glow.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 0, E.width, E.height);
    ctx.strokeStyle = '#bd9855'; ctx.lineWidth = 2; ctx.strokeRect(42, 92, 996, 1580);
    ctx.fillStyle = '#d7b76d'; ctx.fillRect(70, 280, 92, 4);
    if (scene.chart) drawGoldChart(E, scene.chart, { x: 110, y: 760, w: 860, h: 610 }, local);
    fillLowerShade(E, 1150, 'rgba(0,0,0,.78)'); E.grainOverlay(0.1);
  }

  function drawGoldChart(E, chart, rect, local) {
    const ctx = E.ctx, values = chart.values || [], labels = chart.labels || [];
    const max = Math.max(0.0001, finite(chart.max, Math.max(...values, 1)));
    ctx.save(); ctx.fillStyle = 'rgba(7,8,10,.86)'; roundedRect(ctx, rect.x - 32, rect.y - 55, rect.w + 64, rect.h + 105, 18); ctx.fill();
    if (chart.title) { ctx.fillStyle = '#f1eadc'; ctx.font = `650 34px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(chart.title, rect.x, rect.y - 10); }
    const rowH = rect.h / Math.max(1, values.length), barH = Math.min(22, rowH * 0.28);
    values.forEach((raw, i) => {
      const y = rect.y + i * rowH + 42, p = easeOut(progress(local, 0.45 + i * 0.18, 0.8));
      ctx.fillStyle = '#eee6d8'; ctx.font = `550 29px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(labels[i] || `Item ${i + 1}`, rect.x, y - 16);
      ctx.fillStyle = '#39352d'; roundedRect(ctx, rect.x, y, rect.w - 118, barH, 4); ctx.fill();
      const width = Math.max(0, (rect.w - 118) * clamp(raw / max) * p);
      if (width > 0) {
        ctx.fillStyle = '#c9a458'; roundedRect(ctx, rect.x, y, width, barH, 4); ctx.fill();
        ctx.fillStyle = '#c9a458'; ctx.fillRect(rect.x, y, Math.min(width, 5), barH);
      }
      ctx.fillStyle = '#eee6d8'; ctx.font = `650 28px ${FONT}`; ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(raw * p * 100) / 100}${chart.unit || ''}`, rect.x + rect.w, y + barH);
    });
    const axisY = rect.y + rect.h + 18; ctx.strokeStyle = '#4d473b'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(rect.x, axisY); ctx.lineTo(rect.x + rect.w - 118, axisY); ctx.stroke();
    ctx.fillStyle = '#bdb3a1'; ctx.font = `450 22px ${FONT}`; ctx.textBaseline = 'top';
    [0, 0.5, 1].forEach((p, i) => { ctx.textAlign = i === 0 ? 'left' : i === 2 ? 'right' : 'center'; ctx.fillText(`${Math.round(max * p)}${chart.unit || ''}`, rect.x + (rect.w - 118) * p, axisY + 12); });
    ctx.restore();
  }

  function drawPiying(E, env) {
    const { scene, local, index, t } = env, ctx = E.ctx;
    const flicker = 0.9 + hash(`${E.seed}:lamp:${Math.floor(t * 12)}`) * 0.1;
    const lamp = ctx.createRadialGradient(540, 720, 60, 540, 720, 980);
    lamp.addColorStop(0, `rgba(255,213,132,${0.93 * flicker})`); lamp.addColorStop(0.65, 'rgba(190,113,55,.82)'); lamp.addColorStop(1, '#2b120c');
    ctx.fillStyle = lamp; ctx.fillRect(0, 0, E.width, E.height);
    const screen = { x: 90, y: 220, w: 900, h: 1190 };
    ctx.fillStyle = `rgba(239,190,116,${0.68 * flicker})`; ctx.fillRect(screen.x, screen.y, screen.w, screen.h);
    ctx.save(); roundedRect(ctx, screen.x, screen.y, screen.w, screen.h, 4); ctx.clip();
    for (let i = 0; i < 160; i++) {
      ctx.strokeStyle = `rgba(89,48,29,${0.025 + hash(`weave:a:${i}`) * 0.03})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(screen.x, screen.y + i * 8); ctx.lineTo(screen.x + screen.w, screen.y + i * 8 + 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(screen.x + i * 6, screen.y); ctx.lineTo(screen.x + i * 6 + 8, screen.y + screen.h); ctx.stroke();
    }
    const reveal = easeOut(progress(local, 0.15, 1));
    ctx.globalAlpha = reveal; ctx.filter = `blur(${(1 - reveal) * 14}px) sepia(.85) contrast(1.3) drop-shadow(18px 22px 9px rgba(49,17,10,.45))`;
    E.drawPlate(scene.asset, { x: 145, y: 315, w: 790, h: 930 }, scene, local, { fit: 'contain' }); ctx.restore();
    const fade = index > 0 ? Math.sin(progress(local, 0, 0.48) * Math.PI) : 0;
    if (fade > 0) { ctx.fillStyle = `rgba(20,6,4,${0.86 * (1 - fade)})`; ctx.fillRect(screen.x, screen.y, screen.w, screen.h); }
    ctx.fillStyle = '#32150e'; ctx.fillRect(42, 156, 996, 84); ctx.fillRect(42, 1400, 996, 174); ctx.fillRect(42, 156, 62, 1418); ctx.fillRect(976, 156, 62, 1418);
    ctx.strokeStyle = '#8a4c27'; ctx.lineWidth = 5;
    for (let i = 0; i < 35; i++) {
      const y = 170 + i * 40; ctx.beginPath(); ctx.moveTo(48, y); ctx.bezierCurveTo(270, y - 15, 760, y + 18, 1030, y - 5); ctx.stroke();
    }
    ctx.fillStyle = '#c28243'; for (const x of [72, 1008]) for (const y of [198, 1480]) { ellipsePath(ctx, x, y, 9, 9); ctx.fill(); }
    E.grainOverlay(0.14, 'multiply');
  }

  function drawDunhuang(E, env) {
    const { scene, local, index, t } = env, ctx = E.ctx;
    ctx.fillStyle = '#100d0b'; ctx.fillRect(0, 0, E.width, E.height);
    ctx.save(); ctx.beginPath(); ctx.moveTo(115, 1460); ctx.lineTo(115, 530); ctx.quadraticCurveTo(540, 40, 965, 530); ctx.lineTo(965, 1460); ctx.closePath(); ctx.clip();
    E.drawTransitionPlate(scene, index, local, { x: 90, y: 200, w: 900, h: 1280 }, { focal: scene.focal || [0.5, 0.46] });
    const beam = ctx.createLinearGradient(240, 120, 820, 1370);
    beam.addColorStop(0, 'rgba(255,214,139,.38)'); beam.addColorStop(0.55, 'rgba(255,190,102,.1)'); beam.addColorStop(1, 'rgba(255,180,90,0)');
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(160, 90); ctx.lineTo(410, 90); ctx.lineTo(900, 1450); ctx.lineTo(500, 1450); ctx.closePath(); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 85; i++) {
      const x = 110 + hash(`${E.seed}:flake:x:${index}:${i}`) * 860, y = 260 + hash(`flake:y:${i}`) * 1170;
      const r = 2 + hash(`flake:r:${i}`) * 14, appear = progress(local, hash(`flake:t:${i}`) * 2, 1.5);
      ctx.fillStyle = `rgba(218,190,139,${0.1 + appear * 0.36})`;
      ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r * 0.2, y - r * 0.6); ctx.lineTo(x + r, y - r * 0.15); ctx.lineTo(x + r * 0.35, y + r); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    for (let i = 0; i < 90; i++) {
      const x = 120 + ((hash(`${E.seed}:dust:x:${i}`) * 850 + t * (3 + hash(`dust:s:${i}`) * 10)) % 850);
      const y = 120 + hash(`dust:y:${i}`) * 1370, a = 0.12 + hash(`dust:a:${i}`) * 0.4;
      ctx.fillStyle = `rgba(255,220,158,${a})`; ellipsePath(ctx, x, y, 1 + hash(`dust:r:${i}`) * 2.5, 1 + hash(`dust:r2:${i}`) * 2.5); ctx.fill();
    }
    ctx.strokeStyle = '#6f4c2d'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(105, 1460); ctx.lineTo(105, 530); ctx.quadraticCurveTo(540, 25, 975, 530); ctx.lineTo(975, 1460); ctx.stroke();
    E.grainOverlay(0.18, 'multiply');
  }

  function galleryLabel(E, label, sublabel, x, y, align = 'center') {
    const ctx = E.ctx; ctx.save(); ctx.fillStyle = '#e8dfca'; roundedRect(ctx, x - 175, y - 38, 350, sublabel ? 104 : 70, 3); ctx.fill();
    ctx.strokeStyle = '#9c8e74'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#28251f'; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.font = `600 28px ${SERIF}`; ctx.fillText(label || '', x, y, 310);
    if (sublabel) { ctx.font = `450 21px ${FONT}`; ctx.fillStyle = '#655d50'; ctx.fillText(sublabel, x, y + 40, 310); }
    ctx.restore();
  }

  function framedPlate(E, asset, scene, local, outer, options = {}) {
    const ctx = E.ctx, margin = finite(options.margin, 34);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 18;
    ctx.fillStyle = options.frameColor || '#5b4128'; ctx.fillRect(outer.x, outer.y, outer.w, outer.h); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = options.highlight || '#b6965f'; ctx.lineWidth = 7; ctx.strokeRect(outer.x + 8, outer.y + 8, outer.w - 16, outer.h - 16);
    ctx.strokeStyle = '#241a12'; ctx.lineWidth = 4; ctx.strokeRect(outer.x + 20, outer.y + 20, outer.w - 40, outer.h - 40);
    const inner = { x: outer.x + margin, y: outer.y + margin, w: outer.w - margin * 2, h: outer.h - margin * 2 };
    E.drawPlate(asset, inner, scene, local, { focal: options.focal || scene.focal, crop: options.crop });
    if (options.sheen) {
      ctx.save(); roundedRect(ctx, inner.x, inner.y, inner.w, inner.h, 0); ctx.clip(); ctx.globalCompositeOperation = 'screen';
      const center = inner.x - inner.w + progress(local, 0, scene.end - scene.start) * inner.w * 3;
      const sheen = ctx.createLinearGradient(center - 180, inner.y, center + 180, inner.y + inner.h);
      sheen.addColorStop(0, 'rgba(255,239,190,0)'); sheen.addColorStop(0.48, 'rgba(255,239,190,.15)'); sheen.addColorStop(0.52, 'rgba(255,239,190,.25)'); sheen.addColorStop(1, 'rgba(255,239,190,0)');
      ctx.fillStyle = sheen; ctx.fillRect(inner.x, inner.y, inner.w, inner.h); ctx.restore();
    }
    ctx.restore(); return inner;
  }

  function drawGallery(E, env) {
    const { scene, local, index } = env, ctx = E.ctx;
    if (E.config.style === 'oil') {
      fillGradient(E, [[0, '#1c1917'], [1, '#080808']]);
      const outer = { x: 100, y: 270, w: 880, h: 1030 };
      framedPlate(E, scene.asset, scene, local, outer, { sheen: true, margin: 42, frameColor: '#4d331e' });
      galleryLabel(E, scene.artLabel || scene.title, scene.artMeta || 'EXAMPLE PAINTING', 540, 1390);
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      const light = ctx.createLinearGradient(0, 0, E.width, E.height); light.addColorStop(0, 'rgba(255,222,158,.13)'); light.addColorStop(0.5, 'rgba(255,222,158,0)');
      ctx.fillStyle = light; ctx.fillRect(0, 0, E.width, E.height); ctx.restore(); E.grainOverlay(0.12);
      return;
    }
    fillGradient(E, [[0, '#58544d'], [0.7, '#34312d'], [1, '#1d1c1a']]);
    ctx.fillStyle = 'rgba(255,255,255,.035)'; for (let y = 0; y < 1500; y += 80) ctx.fillRect(0, y, E.width, 1);
    const exhibits = scene.exhibits || [];
    const slides = scene.slides || [{ at: 0, active: 0 }];
    let slideIndex = 0; slides.forEach((slide, i) => { if (local >= slide.at) slideIndex = i; });
    const active = slides[slideIndex] ? slides[slideIndex].active : 0;
    exhibits.forEach((exhibit, i) => {
      const defaultPositions = [[0.06, 0.25, 0.4, 0.38], [0.54, 0.25, 0.4, 0.38], [0.29, 0.69, 0.42, 0.27]];
      const p = exhibit.at || defaultPositions[i % 3];
      const outer = { x: p[0] * E.width, y: p[1] * E.height, w: p[2] * E.width, h: p[3] * E.height };
      ctx.save(); ctx.globalAlpha = i === active ? 1 : 0.48;
      if (i === active) { ctx.shadowColor = 'rgba(255,221,153,.55)'; ctx.shadowBlur = 40; }
      framedPlate(E, exhibit.asset, scene, local, outer, { margin: 22, frameColor: '#382d23', sheen: i === active, focal: exhibit.focal, crop: exhibit.crop });
      galleryLabel(E, exhibit.label, exhibit.meta, outer.x + outer.w / 2, outer.y + outer.h + 65);
      ctx.restore();
    });
    const slide = slides[slideIndex];
    if (slide && slide.text) E.drawTextLayer({ text: slide.text, at: [0.5, 0.79], from: slide.at, size: 38,
      maxWidth: 0.8, color: '#f0e8d8', align: 'center', reveal: 'fade', box: 'rgba(20,18,16,.8)' }, scene, local);
    ctx.fillStyle = '#131311'; ctx.fillRect(0, 1640, E.width, 160);
  }

  function drawOrientalCuts(E, env) {
    const { scene, local } = env, ctx = E.ctx;
    const beatMap = scene.beatMap || [];
    const sequence = (scene.sequence || [{ at: 0, asset: scene.asset }]).map((item, i) =>
      typeof item === 'string' ? { at: finite(beatMap[i], i * 2), asset: item } : item);
    let cut = sequence[0], cutIndex = 0;
    sequence.forEach((item, i) => { if (local >= item.at) { cut = item; cutIndex = i; } });
    const cutScene = Object.assign({}, scene, { camera: cut.camera || scene.camera, focal: cut.focal || scene.focal, crop: cut.crop || scene.crop });
    E.drawPlate(cut.asset, { x: 0, y: 0, w: E.width, h: E.height }, cutScene, Math.max(0, local - cut.at));
    const age = local - cut.at;
    if (age < 0.18) {
      const p = age / 0.18; ctx.fillStyle = `rgba(244,235,215,${(1 - p) * 0.8})`;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(E.width * (1 - p), 0); ctx.lineTo(E.width * (1 - p) - 240, E.height); ctx.lineTo(0, E.height); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(115,25,19,.82)'; ctx.fillRect(50, 290, 10, 310);
    ctx.fillStyle = '#efe2c4'; ctx.font = `700 25px ${SERIF}`; ctx.textAlign = 'left';
    ctx.fillText(`${String(cutIndex + 1).padStart(2, '0')} / ${String(sequence.length).padStart(2, '0')}`, 82, 322);
    fillLowerShade(E, 1080, 'rgba(16,12,10,.8)'); E.grainOverlay(0.13);
  }

  function focusAt(scene, local) {
    const regions = scene.focusRegions || [{ at: 0, x: 0.5, y: 0.5, radiusX: 0.3, radiusY: 0.24, blur: 12 }];
    if (local <= regions[0].at) return regions[0];
    for (let i = 1; i < regions.length; i++) {
      if (local <= regions[i].at) {
        const a = regions[i - 1], b = regions[i], p = easeInOut(progress(local, a.at, b.at - a.at));
        return { x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), radiusX: mix(a.radiusX, b.radiusX, p),
          radiusY: mix(a.radiusY, b.radiusY, p), blur: mix(a.blur ?? 12, b.blur ?? 12, p) };
      }
    }
    return regions[regions.length - 1];
  }

  function drawMacro(E, env) {
    const { scene, local, index } = env, ctx = E.ctx, focus = focusAt(scene, local);
    ctx.save(); ctx.filter = `blur(${finite(focus.blur, 12)}px)`;
    E.drawTransitionPlate(scene, index, local, { x: -25, y: -25, w: E.width + 50, h: E.height + 50 }); ctx.restore();
    const layer = E.resetLayer();
    const previousCtx = E.ctx; E.ctx = layer;
    E.drawPlate(scene.asset, { x: 0, y: 0, w: E.width, h: E.height }, scene, local);
    E.ctx = previousCtx;
    layer.globalCompositeOperation = 'destination-in'; layer.save();
    layer.translate(focus.x * E.width, focus.y * E.height); layer.scale(focus.radiusX * E.width, focus.radiusY * E.height);
    const mask = layer.createRadialGradient(0, 0, 0.35, 0, 0, 1);
    mask.addColorStop(0, 'rgba(0,0,0,1)'); mask.addColorStop(0.68, 'rgba(0,0,0,.96)'); mask.addColorStop(1, 'rgba(0,0,0,0)');
    layer.fillStyle = mask; layer.fillRect(-1, -1, 2, 2); layer.restore(); ctx.drawImage(E.layer, 0, 0);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.34)'; ctx.lineWidth = 2;
    ellipsePath(ctx, focus.x * E.width, focus.y * E.height, focus.radiusX * E.width * 0.78, focus.radiusY * E.height * 0.78); ctx.stroke(); ctx.restore();
    fillLowerShade(E, 1200, 'rgba(5,10,9,.72)');
  }

  function drawClay(E, env) {
    const { scene, local, index, t } = env, ctx = E.ctx;
    const boilTime = Math.floor(t * 12) / 12, frame = Math.floor(t * 12);
    const boilScene = Object.assign({}, scene, { camera: [
      { at: 0, zoom: finite(scene.zoom, 1.03), panX: (hash(`${E.seed}:boil:x:${frame}`) - 0.5) * 0.025, panY: (hash(`${E.seed}:boil:y:${frame}`) - 0.5) * 0.025 },
    ] });
    E.paper('#b7a995');
    ctx.save(); ctx.shadowColor = 'rgba(47,32,24,.4)'; ctx.shadowBlur = 42; ctx.shadowOffsetY = 24;
    ctx.fillStyle = '#6f5845'; roundedRect(ctx, 60, 235, 960, 1180, 58); ctx.fill(); ctx.restore();
    ctx.save(); roundedRect(ctx, 80, 255, 920, 1130, 44); ctx.clip();
    E.drawPlate(scene.asset, { x: 80, y: 255, w: 920, h: 1130 }, boilScene, boilTime - scene.start);
    const highlight = ctx.createLinearGradient(80, 255, 950, 1250); highlight.addColorStop(0, 'rgba(255,244,215,.22)'); highlight.addColorStop(0.35, 'rgba(255,255,255,0)'); highlight.addColorStop(1, 'rgba(47,29,21,.18)');
    ctx.fillStyle = highlight; ctx.fillRect(80, 255, 920, 1130);
    ctx.globalCompositeOperation = 'soft-light'; ctx.strokeStyle = 'rgba(64,43,33,.25)'; ctx.lineWidth = 3;
    for (let i = 0; i < 26; i++) {
      const x = 120 + hash(`${E.seed}:finger:x:${index}:${i}`) * 850, y = 300 + hash(`finger:y:${i}`) * 1000;
      for (let ring = 0; ring < 4; ring++) { ctx.beginPath(); ctx.ellipse(x, y, 10 + ring * 7, 18 + ring * 9, hash(`finger:a:${i}`) * Math.PI, 0.2, Math.PI * 1.75); ctx.stroke(); }
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,232,197,.48)'; ctx.lineWidth = 8; roundedRect(ctx, 84, 259, 912, 1122, 42); ctx.stroke();
    E.grainOverlay(0.12);
  }

  function drawIso(E, env) {
    const { scene, local, index } = env, ctx = E.ctx;
    fillGradient(E, [[0, '#d5e1dd'], [1, '#9eb7b1']]);
    ctx.save(); ctx.strokeStyle = 'rgba(56,84,78,.1)'; ctx.lineWidth = 1;
    for (let i = -20; i < 40; i++) { ctx.beginPath(); ctx.moveTo(i * 70, 200); ctx.lineTo(i * 70 + 850, 1400); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i * 70, 200); ctx.lineTo(i * 70 - 850, 1400); ctx.stroke(); }
    ctx.restore();
    E.drawPlate(scene.asset, { x: 0, y: 180, w: E.width, h: 1260 }, scene, local);
    const layer = E.resetLayer(), previous = E.ctx; E.ctx = layer; layer.filter = 'blur(14px)';
    E.drawPlate(scene.asset, { x: -20, y: 160, w: E.width + 40, h: 1300 }, scene, local); E.ctx = previous;
    layer.globalCompositeOperation = 'destination-in';
    const mask = layer.createLinearGradient(0, 180, 0, 1440);
    mask.addColorStop(0, '#000'); mask.addColorStop(0.26, '#000'); mask.addColorStop(0.43, 'rgba(0,0,0,0)');
    mask.addColorStop(0.65, 'rgba(0,0,0,0)'); mask.addColorStop(0.82, '#000'); mask.addColorStop(1, '#000');
    layer.fillStyle = mask; layer.fillRect(0, 160, E.width, 1300); ctx.drawImage(E.layer, 0, 0);
    for (const [i, label] of (scene.labels || []).entries()) {
      const target = normalizePoint(label.at), anchor = normalizePoint(label.anchor || [label.at[0] > 0.5 ? 0.75 : 0.25, label.at[1] - 0.12]);
      const tx = target.x * E.width, ty = 180 + target.y * 1260, ax = anchor.x * E.width, ay = 180 + anchor.y * 1260;
      const p = easeOut(progress(local, finite(label.from, 0.5 + i * 0.35), 0.65)); ctx.save(); ctx.globalAlpha = p;
      ctx.strokeStyle = '#34544d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.fillStyle = '#f5f0df'; roundedRect(ctx, ax - 145, ay - 47, 290, 84, 12); ctx.fill(); ctx.strokeStyle = '#54756c'; ctx.stroke();
      ctx.fillStyle = '#29453f'; ctx.font = `650 27px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label.text, ax, ay - 5, 260); ctx.restore();
    }
    E.grainOverlay(0.06);
  }

  function activeDialogue(scene, local) {
    const rows = scene.dialogue || [];
    let active = rows[0] || null;
    rows.forEach(row => { if (local >= finite(row.from, 0) && local <= finite(row.to, scene.end - scene.start)) active = row; });
    return active;
  }

  function drawDrama(E, env) {
    const { scene, local, index } = env, ctx = E.ctx, warm = E.config.style === 'warm-anime';
    E.drawPlate(scene.asset, { x: 0, y: 0, w: E.width, h: E.height }, scene, local);
    const shade = ctx.createLinearGradient(0, 600, 0, 1600); shade.addColorStop(0, 'rgba(20,15,25,0)'); shade.addColorStop(1, warm ? 'rgba(71,38,35,.82)' : 'rgba(14,12,28,.88)');
    ctx.fillStyle = shade; ctx.fillRect(0, 500, E.width, 1150);
    const dialogue = activeDialogue(scene, local), speaker = dialogue && dialogue.speaker;
    const cast = E.config.cast || [];
    cast.forEach((member, i) => {
      const active = member.id === speaker, side = member.side || (i % 2 ? 'right' : 'left');
      const w = active ? 520 : 430, h = active ? 810 : 690;
      const x = side === 'right' ? E.width - w - (active ? 30 : 0) : (active ? -30 : -70), y = 1430 - h;
      ctx.save(); ctx.globalAlpha = active ? 1 : 0.48; ctx.filter = active ? 'none' : 'saturate(.55) brightness(.72)';
      E.drawPlate(member.asset, { x, y, w, h }, scene, local, { fit: 'contain', focal: member.focal || [0.5, 0.35], crop: member.crop }); ctx.restore();
    });
    if (warm) {
      for (const reaction of scene.reactions || []) {
        if (local < reaction.from || local > reaction.to) continue;
        const member = cast.find(person => person.id === reaction.speaker), at = normalizePoint(reaction.at || [0.5, 0.29]);
        const x = at.x * E.width, y = at.y * E.height;
        ctx.save(); ctx.globalAlpha = easeOut(progress(local, reaction.from, 0.3)); ctx.fillStyle = 'rgba(255,244,224,.94)';
        roundedRect(ctx, x - 250, y - 82, 500, 164, 36); ctx.fill(); ctx.strokeStyle = '#a56658'; ctx.lineWidth = 4; ctx.stroke();
        if (member) E.drawPlate(member.asset, { x: x - 232, y: y - 65, w: 112, h: 126 }, scene, local, { fit: 'cover', focal: [0.5, 0.25], radius: 48 });
        ctx.fillStyle = '#613d39'; ctx.font = `650 28px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        wrapLines(ctx, reaction.text, 330).slice(0, 3).forEach((line, i) => ctx.fillText(line, x - 100, y - 30 + i * 40)); ctx.restore();
      }
    }
    if (dialogue) {
      const member = cast.find(person => person.id === dialogue.speaker);
      ctx.save(); const enter = easeOut(progress(local, dialogue.from, 0.32)); ctx.globalAlpha = enter;
      ctx.fillStyle = warm ? 'rgba(255,247,231,.95)' : 'rgba(18,17,32,.91)'; roundedRect(ctx, 70, 1370, 940, 270, warm ? 36 : 12); ctx.fill();
      ctx.strokeStyle = warm ? '#bf8170' : '#bda4e2'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = warm ? '#9a554b' : '#d0b5fa'; ctx.font = `750 29px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(member ? member.name : dialogue.speaker, 112, 1430);
      ctx.fillStyle = warm ? '#493531' : '#f4eefc'; ctx.font = `600 38px ${FONT}`;
      wrapLines(ctx, dialogue.text, 840).slice(0, 3).forEach((line, i) => ctx.fillText(line, 112, 1500 + i * 52)); ctx.restore();
    }
    if (warm) {
      ctx.strokeStyle = 'rgba(255,239,211,.8)'; ctx.lineWidth = 12; ctx.strokeRect(28, 94, 1024, 1560);
      if (index > 0 && local < 0.8) drawPageTurn(E, env);
    } else {
      ctx.strokeStyle = 'rgba(221,201,255,.45)'; ctx.lineWidth = 3; ctx.strokeRect(38, 104, 1004, 1530);
      ctx.fillStyle = '#d4baf0'; ctx.fillRect(58, 210, 100, 5);
    }
    E.grainOverlay(warm ? 0.06 : 0.1);
  }

  function drawPageTurn(E, env) {
    const { scene, index, local } = env, ctx = E.ctx, previous = E.config.scenes[index - 1];
    const p = easeInOut(progress(local, 0, 0.8)), edge = p * (E.width + 180) - 90;
    ctx.save(); ctx.beginPath(); ctx.moveTo(edge, 0); ctx.lineTo(E.width, 0); ctx.lineTo(E.width, E.height); ctx.lineTo(edge + 120, E.height); ctx.closePath(); ctx.clip();
    E.drawPlate(previous.asset, { x: 0, y: 0, w: E.width, h: E.height }, previous, previous.end - previous.start);
    const fold = ctx.createLinearGradient(edge, 0, edge + 180, 0); fold.addColorStop(0, 'rgba(62,35,34,.4)'); fold.addColorStop(0.5, 'rgba(255,246,225,.78)'); fold.addColorStop(1, 'rgba(255,246,225,0)');
    ctx.fillStyle = fold; ctx.fillRect(edge, 0, E.width - edge, E.height); ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(255,247,227,.9)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(edge, 0); ctx.lineTo(edge + 120, E.height); ctx.stroke(); ctx.restore();
  }

  const RENDERERS = {
    rain: drawRain,
    anisky: drawAnisky,
    watercolor: drawWatercolor,
    instant: drawInstant,
    calligraphy: drawCalligraphy,
    'chibi-pencil': drawStory,
    'pastel-storybook': drawStory,
    'gold-cinema': drawGoldCinema,
    piying: drawPiying,
    dunhuang: drawDunhuang,
    museum: drawGallery,
    oil: drawGallery,
    'oriental-cuts': drawOrientalCuts,
    macro: drawMacro,
    clay: drawClay,
    iso: drawIso,
    'ai-drama': drawDrama,
    'warm-anime': drawDrama,
  };

  function create(config) {
    const api = { width: 1080, height: 1920, outputWidth: 1080, outputHeight: 1920,
      duration: finite(config && config.duration, 12), pixelated: false, ready: null, render: null,
      assets: null, assetStatus: null, config };
    const engine = new Engine(config, api);
    api.width = engine.width; api.height = engine.height;
    api.outputWidth = engine.outputWidth; api.outputHeight = engine.outputHeight;
    api.duration = engine.duration; api.assetStatus = engine.assetStatus;
    api.assets = engine.assets; api.render = time => engine.render(time);
    api.ready = engine.load();
    return api;
  }

  root.PlateRuntime = Object.freeze({ create, version: 1, brandText: BRAND_TEXT });
})(window);
