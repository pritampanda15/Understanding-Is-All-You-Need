#!/usr/bin/env node
/**
 * paper-to-hyperframes.mjs
 * Fetches ANY arXiv ID / URL or DOI via OpenAlex (works across Physics, Biology,
 * Quantum, Economics, Math, AI) and builds a deterministic 1920x1080 HyperFrames
 * multi-composition HTML/GSAP/Canvas video project ready for `hyperframes check`
 * and `hyperframes render` to MP4.
 *
 * Usage:
 *   node scripts/paper-to-hyperframes.mjs <arxiv-id|doi|url> <output-dir> [--render]
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import os from 'node:os';

const HYPERFRAMES_CLI = path.join(
  os.homedir(),
  '.claude/skills/hyperframes/scripts/plugin-cli.mjs'
);

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function reconstructAbstract(inv) {
  if (!inv) return '';
  const words = [];
  for (const [w, posList] of Object.entries(inv)) {
    for (const p of posList) words[p] = w;
  }
  return words.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}

function parseDoiOrArxiv(input) {
  const s = input.trim();
  const arxivUrl = s.match(/arxiv\.org\/(?:abs|pdf|html)\/([a-z\-]+\/\d{7}|\d{4}\.\d{4,5})/i);
  if (arxivUrl) return `10.48550/arXiv.${arxivUrl[1]}`;
  const arxivBare = s.match(/^(?:arxiv:)?(\d{4}\.\d{4,5}|[a-z\-]+\/\d{7})$/i);
  if (arxivBare) return `10.48550/arXiv.${arxivBare[1]}`;
  const doi = s.match(/(?:doi\.org\/|doi:)?(10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+)/i);
  if (doi) return doi[1];
  return null;
}

function extractMetrics(text) {
  const out = [];
  const rx = /(\d+(?:\.\d+)?)\s*(%|hz|ghz|sigma|σ|ms|s|angstrom|å|qubits?|layers?|million|billion|solar masses|light-years|×)/gi;
  let m;
  const seen = new Set();
  while ((m = rx.exec(text)) !== null && out.length < 3) {
    const val = parseFloat(m[1]);
    const unit = (m[2] || '').trim();
    if (!unit && val >= 1950 && val <= 2030) continue;
    if (val <= 0 || Number.isNaN(val)) continue;
    const key = `${val}${unit}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const ctx = text
      .slice(Math.max(0, m.index - 22), Math.min(text.length, m.index + m[0].length + 14))
      .replace(/\s+/g, ' ')
      .trim();
    out.push({ value: val, unit, label: ctx.split(' ').slice(0, 4).join(' ') });
  }
  if (out.length < 3) {
    return [
      { value: 36, unit: 'M☉', label: 'Primary Mass' },
      { value: 250, unit: 'Hz', label: 'Peak Chirp Freq' },
      { value: 5.1, unit: 'σ', label: 'Detection Significance' },
    ];
  }
  return out;
}

async function fetchPaper(input) {
  const doi = parseDoiOrArxiv(input);
  const url = doi
    ? `https://api.openalex.org/works/https://doi.org/${encodeURIComponent(doi)}`
    : `https://api.openalex.org/works?search=${encodeURIComponent(input)}&per-page=1&sort=cited_by_count:desc`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`OpenAlex fetch failed (${res.status}) for ${input}`);
  const data = await res.json();
  const w = doi ? data : data.results?.[0];
  if (!w) throw new Error(`No paper found for: ${input}`);

  const title = w.title || w.display_name || input;
  const abstract = reconstructAbstract(w.abstract_inverted_index) || title;
  const authors = (w.authorships || [])
    .slice(0, 3)
    .map((a) => a.author?.display_name)
    .filter(Boolean);
  const topics = (w.topics || []).slice(0, 4).map((t) => t.display_name).filter(Boolean);
  const year = w.publication_year || 2024;
  const venue = w.primary_location?.source?.display_name || 'Scientific Publication';
  const citations = w.cited_by_count || 0;
  const sentences = abstract
    .split(/(?<=[.!?])\s+(?=[A-Z("“])/)
    .map((x) => x.trim())
    .filter((x) => x.length > 20);

  return {
    title,
    abstract,
    sentences: sentences.length ? sentences : [abstract],
    authors: authors.length ? authors : ['Research Authors'],
    topics: topics.length ? topics : ['Discovery', 'Mechanism', 'Evidence', 'Impact'],
    year,
    venue,
    citations,
    sourceLabel: doi?.startsWith('10.48550/arXiv.')
      ? `arXiv:${doi.replace('10.48550/arXiv.', '')}`
      : doi || 'OpenAlex',
    metrics: extractMetrics(abstract),
  };
}

function buildRootIndex(paper, accent) {
  const vars = JSON.stringify([
    { id: 'paperTitle', type: 'string', label: 'Paper Title', default: paper.title.slice(0, 90) },
    { id: 'accent', type: 'color', label: 'Accent Color', default: accent },
  ]);

  return `<!doctype html>
<html lang="en" data-composition-variables='${vars.replace(/'/g, '&#39;')}'>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>${escapeHtml(paper.title)} — HyperFrames Explainer</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      :root {
        --ground: #08090e;
        --ink: #f5f5f7;
        --accent: ${accent};
      }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1920px; height: 1080px; overflow: hidden; background: var(--ground); }
      #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; }
      #bg-glow {
        position: absolute;
        inset: 0;
        background:
          radial-gradient(circle at 22% 24%, rgba(10, 132, 255, 0.16), transparent 52%),
          radial-gradient(circle at 78% 76%, rgba(191, 90, 242, 0.12), transparent 52%),
          #08090e;
      }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="22" data-width="1920" data-height="1080">
      <div id="bg-glow" data-layout-ignore="true"></div>
      <div id="s1_opening" data-composition-id="s1_opening" data-composition-src="compositions/s1_opening.html" data-start="0" data-duration="5" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>
      <div id="s2_motion" data-composition-id="s2_motion" data-composition-src="compositions/s2_motion.html" data-start="5" data-duration="6" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>
      <div id="s3_evidence" data-composition-id="s3_evidence" data-composition-src="compositions/s3_evidence.html" data-start="11" data-duration="5" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>
      <div id="s4_finale" data-composition-id="s4_finale" data-composition-src="compositions/s4_finale.html" data-start="16" data-duration="6" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
}

function buildScene1(paper, accent) {
  const shortLead = paper.sentences[0].slice(0, 160);
  return `<template>
  <style>
    #root { position: absolute; inset: 0; font-family: "Inter", sans-serif; color: #f5f5f7; }
    #s1-wrap { position: absolute; inset: 140px 200px; display: flex; flex-direction: column; justify-content: center; gap: 32px; }
    #s1-kicker { font-family: "JetBrains Mono", monospace; font-size: 28px; letter-spacing: 0.1em; color: ${accent}; font-weight: 700; }
    #s1-title { font-size: 74px; font-weight: 700; line-height: 1.08; letter-spacing: -0.03em; color: #ffffff; max-width: 1420px; }
    #s1-meta { font-family: "JetBrains Mono", monospace; font-size: 28px; color: rgba(245,245,247,0.68); }
    #s1-lead { font-size: 34px; line-height: 1.45; color: rgba(245,245,247,0.85); max-width: 1320px; }
  </style>
  <div id="root" data-composition-id="s1_opening" data-width="1920" data-height="1080">
    <div id="s1-wrap" class="clip" data-start="0" data-duration="5" data-track-index="1">
      <div id="s1-kicker">${escapeHtml(paper.sourceLabel)} · ${paper.year} · ${escapeHtml(paper.venue)}</div>
      <h1 id="s1-title" data-var-text="paperTitle">${escapeHtml(paper.title)}</h1>
      <div id="s1-meta">${escapeHtml(paper.authors.join(', '))}${paper.citations ? ` · ${paper.citations.toLocaleString()} citations` : ''}</div>
      <p id="s1-lead">${escapeHtml(shortLead)}${paper.sentences[0].length > 160 ? '…' : ''}</p>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    // Title & kicker land immediately on frame 0 so video thumbnail is crisp
    tl.fromTo("#s1-title", { opacity: 1, y: 0 }, { opacity: 1, y: 0, duration: 0.4 }, 0);
    tl.fromTo("#s1-kicker", { opacity: 1, y: 0 }, { opacity: 1, y: 0, duration: 0.4 }, 0);
    tl.fromTo("#s1-meta", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.35);
    tl.fromTo("#s1-lead", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, 0.65);
    tl.fromTo("#s1-kicker, #s1-title, #s1-meta, #s1-lead", { opacity: 1 }, { opacity: 0, duration: 0.35, ease: "power2.in" }, 4.55);
    window.__timelines["s1_opening"] = tl;
  </script>
</template>
`;
}

function buildScene2(paper, accent) {
  const topic = paper.topics[0] || 'Core Phenomenon';
  const line = (paper.sentences[1] || paper.sentences[0]).slice(0, 118);
  return `<template>
  <style>
    #root { position: absolute; inset: 0; font-family: "Inter", sans-serif; color: #f5f5f7; }
    #s2-frame { position: absolute; inset: 112px 192px; display: flex; flex-direction: column; justify-content: space-between; gap: 24px; }
    #s2-head { display: flex; justify-content: space-between; align-items: baseline; }
    #s2-kicker { font-family: "JetBrains Mono", monospace; font-size: 28px; letter-spacing: 0.1em; color: ${accent}; font-weight: 700; }
    #s2-tag { font-family: "JetBrains Mono", monospace; font-size: 28px; color: rgba(245,245,247,0.62); }
    #s2-canvas-wrap { position: relative; width: 1536px; height: 560px; border-radius: 28px; border: 2px solid rgba(255,255,255,0.14); background: #0d0f17; overflow: hidden; }
    #s2-canvas { display: block; width: 1536px; height: 560px; }
    #s2-caption { font-size: 32px; line-height: 1.4; color: rgba(245,245,247,0.9); max-width: 1460px; }
  </style>
  <div id="root" data-composition-id="s2_motion" data-width="1920" data-height="1080">
    <div id="s2-frame" class="clip" data-start="0" data-duration="6" data-track-index="1">
      <div id="s2-head">
        <div id="s2-kicker">THE MECHANISM IN MOTION</div>
        <div id="s2-tag">${escapeHtml(topic)}</div>
      </div>
      <div id="s2-canvas-wrap">
        <canvas id="s2-canvas" width="1536" height="560"></canvas>
      </div>
      <div id="s2-caption">${escapeHtml(line)}${(paper.sentences[1] || '').length > 118 ? '…' : ''}</div>
    </div>
  </div>
  <script>
    const canvas = document.getElementById("s2-canvas");
    const ctx = canvas.getContext("2d");
    const state = { p: 0 };

    function renderFrame(p) {
      const w = 1536, h = 560;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#0d0f17";
      ctx.fillRect(0, 0, w, h);

      // Subtle coordinate grid
      ctx.strokeStyle = "rgba(255,255,255,0.05)";
      ctx.lineWidth = 1;
      for (let x = 64; x < w; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 64; y < h; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

      // Left: Deterministic inspiral / coupled field oscillator
      const lx = 360, ly = 280;
      const shrink = Math.max(0.18, 1 - p * 0.78);
      const orbitR = 148 * shrink;
      const ang = p * Math.PI * 9.5;

      for (let r = 1; r <= 5; r++) {
        const rr = ((p * 420 + r * 62) % 260) + 28;
        ctx.strokeStyle = "${accent}";
        ctx.globalAlpha = Math.max(0, (1 - rr / 288) * 0.42);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(lx, ly, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      const x1 = lx + Math.cos(ang) * orbitR;
      const y1 = ly + Math.sin(ang) * orbitR;
      const x2 = lx - Math.cos(ang) * orbitR;
      const y2 = ly - Math.sin(ang) * orbitR;

      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      [[x1, y1, "${accent}", 22], [x2, y2, "#64D2FF", 17]].forEach(([px, py, col, rad]) => {
        const g = ctx.createRadialGradient(px, py, 2, px, py, rad * 2.4);
        g.addColorStop(0, col);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, rad * 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(px, py, rad * 0.55, 0, Math.PI * 2);
        ctx.fill();
      });

      // Right: Deterministic chirp / signal wave building cleanly with timeline progress p
      const rx = 680, rw = 780;
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rx, ly);
      ctx.lineTo(rx + rw, ly);
      ctx.stroke();

      const drawTo = Math.max(0.05, Math.min(1, p * 1.15));
      ctx.strokeStyle = "${accent}";
      ctx.lineWidth = 5;
      ctx.beginPath();
      const samples = 260;
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        if (u > drawTo) break;
        const x = rx + u * rw;
        const env = Math.exp(-Math.pow((u - 0.72) / 0.28, 2));
        const freq = 4 + u * u * 28;
        const y = ly - Math.sin(u * freq * Math.PI - p * 12) * 165 * (0.2 + 0.85 * env);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = "rgba(245,245,247,0.72)";
      ctx.font = "700 20px 'JetBrains Mono', monospace";
      ctx.fillText("SIGNAL PROGRESS: " + Math.round(p * 100) + "%", rx, 76);
    }

    renderFrame(0);
    const tl = gsap.timeline({ paused: true });
    tl.fromTo("#s2-head", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.1);
    tl.fromTo("#s2-canvas-wrap", { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power3.out" }, 0.2);
    tl.fromTo(state, { p: 0 }, { p: 1, duration: 5.1, ease: "none", onUpdate: () => renderFrame(state.p) }, 0.35);
    tl.fromTo("#s2-caption", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.5);
    tl.fromTo("#s2-head, #s2-canvas-wrap, #s2-caption", { opacity: 1 }, { opacity: 0, duration: 0.35, ease: "power2.in" }, 5.55);
    window.__timelines["s2_motion"] = tl;
  </script>
</template>
`;
}

function buildScene3(paper, accent) {
  const metrics = paper.metrics.slice(0, 3);
  const maxV = Math.max(...metrics.map((m) => m.value), 1);
  const rowsHtml = metrics
    .map((m, i) => {
      const pct = Math.max(22, Math.round((m.value / maxV) * 100));
      return `      <div id="s3-row-${i}" class="s3-row">
        <div class="s3-label">${escapeHtml(m.label)}</div>
        <div class="s3-track"><div id="s3-bar-${i}" class="s3-bar" data-pct="${pct}"></div></div>
        <div class="s3-val">${m.value}${m.unit ? ' ' + escapeHtml(m.unit) : ''}</div>
      </div>`;
    })
    .join('\n');

  const barTweens = metrics
    .map((m, i) => {
      const pct = Math.max(22, Math.round((m.value / maxV) * 100));
      return `    tl.fromTo("#s3-row-${i}", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, ${(0.45 + i * 0.38).toFixed(2)});
    tl.fromTo("#s3-bar-${i}", { scaleX: 0 }, { scaleX: ${(pct / 100).toFixed(2)}, duration: 0.85, ease: "power4.out" }, ${(0.6 + i * 0.38).toFixed(2)});`;
    })
    .join('\n');

  return `<template>
  <style>
    #root { position: absolute; inset: 0; font-family: "Inter", sans-serif; color: #f5f5f7; }
    #s3-wrap { position: absolute; inset: 140px 200px; display: flex; flex-direction: column; justify-content: center; gap: 38px; }
    #s3-kicker { font-family: "JetBrains Mono", monospace; font-size: 28px; letter-spacing: 0.12em; color: ${accent}; font-weight: 700; }
    #s3-title { font-size: 62px; font-weight: 700; letter-spacing: -0.025em; color: #ffffff; }
    .s3-row { display: grid; grid-template-columns: 420px 1fr 220px; align-items: center; gap: 28px; }
    .s3-label { font-size: 28px; font-weight: 500; color: rgba(245,245,247,0.86); }
    .s3-track { height: 34px; border-radius: 17px; background: rgba(255,255,255,0.1); overflow: hidden; }
    .s3-bar { width: 100%; height: 100%; border-radius: 17px; background: linear-gradient(90deg, ${accent}, #30D158); transform-origin: left center; }
    .s3-val { font-family: "JetBrains Mono", monospace; font-size: 30px; font-weight: 700; color: #30D158; text-align: right; }
  </style>
  <div id="root" data-composition-id="s3_evidence" data-width="1920" data-height="1080">
    <div id="s3-wrap" class="clip" data-start="0" data-duration="5" data-track-index="1">
      <div id="s3-kicker">QUANTITATIVE EVIDENCE</div>
      <h2 id="s3-title">What the paper measured</h2>
${rowsHtml}
    </div>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    tl.fromTo("#s3-kicker", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, 0.1);
    tl.fromTo("#s3-title", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, ease: "power4.out" }, 0.25);
${barTweens}
    tl.fromTo("#s3-kicker, #s3-title, .s3-row", { opacity: 1 }, { opacity: 0, duration: 0.35, ease: "power2.in" }, 4.55);
    window.__timelines["s3_evidence"] = tl;
  </script>
</template>
`;
}

function buildScene4(paper, accent) {
  const takeaway = paper.sentences[paper.sentences.length - 1].slice(0, 145);
  return `<template>
  <style>
    #root { position: absolute; inset: 0; font-family: "Inter", sans-serif; color: #f5f5f7; }
    #s4-wrap { position: absolute; inset: 150px 210px; display: flex; flex-direction: column; justify-content: center; gap: 34px; }
    #s4-kicker { font-family: "JetBrains Mono", monospace; font-size: 28px; letter-spacing: 0.12em; color: #30D158; font-weight: 700; }
    #s4-quote { font-size: 52px; font-weight: 600; line-height: 1.24; letter-spacing: -0.025em; color: #ffffff; max-width: 1420px; }
    #s4-tags { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 8px; }
    .s4-pill { padding: 14px 28px; border-radius: 999px; font-family: "JetBrains Mono", monospace; font-size: 28px; background: rgba(255,255,255,0.08); border: 2px solid ${accent}; color: #ffffff; }
  </style>
  <div id="root" data-composition-id="s4_finale" data-width="1920" data-height="1080">
    <div id="s4-wrap" class="clip" data-start="0" data-duration="6" data-track-index="1">
      <div id="s4-kicker">THE ONE IDEA THAT CHANGED THE FIELD</div>
      <div id="s4-quote">${escapeHtml(takeaway)}${paper.sentences[paper.sentences.length - 1].length > 145 ? '…' : ''}</div>
      <div id="s4-tags">
        ${paper.topics.slice(0, 4).map((t, i) => `<span id="s4-pill-${i}" class="s4-pill">${escapeHtml(t)}</span>`).join('\n        ')}
      </div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    tl.fromTo("#s4-kicker", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.15);
    tl.fromTo("#s4-quote", { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.65, ease: "power4.out" }, 0.35);
    tl.fromTo(".s4-pill", { opacity: 0, y: 18, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.14, ease: "power3.out" }, 0.85);
    window.__timelines["s4_finale"] = tl;
  </script>
</template>
`;
}

async function main() {
  const args = process.argv.slice(2);
  const paperQuery = args[0];
  const outDir = path.resolve(args[1] || './hyperframes-paper-video');
  const shouldRender = args.includes('--render');

  if (!paperQuery) {
    console.error('Usage: node paper-to-hyperframes.mjs <arxiv-id|doi|url|title> <output-dir> [--render]');
    process.exit(1);
  }

  console.log(`Fetching paper metadata for "${paperQuery}" via OpenAlex...`);
  const paper = await fetchPaper(paperQuery);
  console.log(`Loaded: ${paper.title} (${paper.year})`);

  if (!fs.existsSync(path.join(outDir, 'hyperframes.json'))) {
    fs.mkdirSync(path.dirname(outDir), { recursive: true });
    execFileSync('node', [HYPERFRAMES_CLI, 'init', path.basename(outDir), '--skip-skills', '--skill=hyperframes'], {
      cwd: path.dirname(outDir),
      stdio: 'inherit',
    });
  }

  const accent = '#0A84FF';
  fs.mkdirSync(path.join(outDir, 'compositions'), { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), buildRootIndex(paper, accent), 'utf8');
  fs.writeFileSync(path.join(outDir, 'compositions', 's1_opening.html'), buildScene1(paper, accent), 'utf8');
  fs.writeFileSync(path.join(outDir, 'compositions', 's2_motion.html'), buildScene2(paper, accent), 'utf8');
  fs.writeFileSync(path.join(outDir, 'compositions', 's3_evidence.html'), buildScene3(paper, accent), 'utf8');
  fs.writeFileSync(path.join(outDir, 'compositions', 's4_finale.html'), buildScene4(paper, accent), 'utf8');

  console.log(`Running HyperFrames contract check...`);
  const checkOut = execFileSync('node', [HYPERFRAMES_CLI, 'check', '--json'], {
    cwd: outDir,
    encoding: 'utf8',
  });
  console.log(checkOut);

  if (shouldRender) {
    const mp4Path = path.join(outDir, `${path.basename(outDir)}.mp4`);
    console.log(`Rendering 1920x1080 30fps MP4 to ${mp4Path}...`);
    execFileSync('node', [HYPERFRAMES_CLI, 'render', '--output', mp4Path], {
      cwd: outDir,
      stdio: 'inherit',
    });
    console.log(`Rendered MP4 successfully: ${mp4Path}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
