// Uso: node build.mjs <archivo.md> [--out <carpeta>] [--format Letter|A4] [--brand "Texto"] [--title "Titulo"] [--html]
// Flujo: .md -> HTML temporal con Mermaid local y estilos Carta -> PDF (Chrome/Edge headless) -> limpia temporales.
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, basename, resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const hasFlag = (n) => args.includes(`--${n}`);
const flag = (n, d) => {
	const i = args.indexOf(`--${n}`);
	return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d;
};

const input = args.find((a, idx) => !a.startsWith('--') && (idx === 0 || !['--out', '--format', '--brand', '--title'].includes(args[idx - 1])));
if (!input) throw new Error('Falta el archivo .md de entrada');

const src = resolve(input);
const srcDir = dirname(src);
const outDir = resolve(flag('out', join(process.env.USERPROFILE ?? process.env.HOME ?? '.', 'Downloads')));
const format = flag('format', 'Letter');
const brand = flag('brand', '');
const emitHtml = hasFlag('html');

let md = readFileSync(src, 'utf8');
const extractedH1 = md.match(/^#\s+(.+)$/m)?.[1];
const title = flag('title', extractedH1 ?? basename(src, '.md'));

// Reemplazar bloques <picture> con banner light para impresion limpia sobre fondo blanco
md = md.replace(/<picture>[\s\S]*?<\/picture>/gi, (block) => {
	const lightMatch =
		block.match(/prefers-color-scheme:\s*light[^>]*srcset=["']([^"']+)["']/i) ??
		block.match(/<img[^>]*src=["']([^"']+)["']/i);
	if (!lightMatch) return block;
	return `<img alt="${title}" src="${lightMatch[1]}" style="width:100%;max-width:100%;display:block;margin:0 auto 12px;">`;
});

const mimeMap = {
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.webp': 'image/webp',
};

function inlineLocalImage(imgPath) {
	if (/^(https?:|data:|file:)/i.test(imgPath)) return imgPath;
	const full = resolve(srcDir, imgPath);
	if (!existsSync(full)) return imgPath;
	const ext = extname(full).toLowerCase();
	const mime = mimeMap[ext];
	if (!mime) return imgPath;
	const b64 = readFileSync(full).toString('base64');
	return `data:${mime};base64,${b64}`;
}

const slug = (t) =>
	t
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/(^-|-$)/g, '');

const toc = [];
const marked = new Marked(
	markedHighlight({
		langPrefix: 'hljs language-',
		highlight: (code, lang) => {
			if (lang === 'mermaid') return code;
			return hljs.getLanguage(lang)
				? hljs.highlight(code, { language: lang }).value
				: hljs.highlightAuto(code).value;
		},
	}),
);

marked.use({
	renderer: {
		code({ text, lang }) {
			if (lang === 'mermaid') {
				const safe = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
				return `<div class="mermaid-box"><pre class="mermaid">${safe}</pre></div>\n`;
			}
			const cls = lang ? ` class="hljs language-${lang}"` : ' class="hljs"';
			return `<pre><code${cls}>${text}</code></pre>\n`;
		},
		link({ href, tokens }) {
			const text = this.parser.parseInline(tokens);
			return /^(https?:|#|mailto:)/.test(href) ? `<a href="${href}">${text}</a>` : text;
		},
		heading({ tokens, depth }) {
			const text = this.parser.parseInline(tokens);
			const id = slug(text.replace(/<[^>]+>/g, ''));
			if (depth === 2) toc.push({ id, text });
			return `<h${depth} id="${id}">${text}</h${depth}>\n`;
		},
		blockquote({ tokens }) {
			const html = this.parser.parse(tokens);
			const m = html.match(/^<p>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(<br\s*\/?>)?\s*/i);
			if (!m) return `<blockquote>${html}</blockquote>\n`;
			const kind = m[1].toLowerCase();
			return `<div class="callout ${kind}"><div class="callout-title">${m[1].toUpperCase()}</div>${html.replace(m[0], '<p>')}</div>\n`;
		},
	},
});

let body = marked.parse(md);

// Incrustar imagenes locales (SVG/PNG/JPG) para que funcionen sin servidor HTTP
body = body.replace(/(<img[^>]+src=["'])([^"']+)(["'])/gi, (_, pre, srcVal, post) => {
	return `${pre}${inlineLocalImage(srcVal)}${post}`;
});

// Diferenciar tablas de datos vs tablas HTML usadas como Bento Grid (sin <th>)
body = body.replace(/<table>([\s\S]*?)<\/table>/gi, (full, inner) => {
	const hasTh = /<th[\s>]/i.test(inner);
	return `<table class="${hasTh ? 'data-table' : 'bento-grid'}">${inner}</table>`;
});

// Para PDF: abrir todos los <details> para que ningun contenido quede oculto al imprimir
const bodyForPdf = body.replace(/<details(?![^>]*\bopen\b)/gi, '<details open');

const css = readFileSync(join(here, 'style.css'), 'utf8');
const hljsCss = readFileSync(join(here, 'node_modules/highlight.js/styles/github.css'), 'utf8');
const mermaidJsPath = join(here, 'node_modules/mermaid/dist/mermaid.min.js');
const mermaidScript = existsSync(mermaidJsPath) ? readFileSync(mermaidJsPath, 'utf8') : '';

const date = new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });
const tocHtml =
	toc.length > 2
		? `<nav class="toc"><h2>Contenido</h2><ul>${toc.map((t) => `<li><a href="#${t.id}">${t.text}</a></li>`).join('')}</ul></nav>`
		: '';

const hasHeroBanner = /^<div align="center">[\s\S]*?<img/i.test(body.trim()) || /^<p align="center">[\s\S]*?<img/i.test(body.trim());
const coverHtml = hasHeroBanner
	? ''
	: `<header class="cover">${brand ? `<div class="brand">${brand}</div>` : ''}<h1 class="doc-title">${title}</h1><div class="meta">${date}</div></header>`;

const stripLeadingH1 = (html) => (hasHeroBanner ? html : html.replace(/^<h1[^>]*>.*?<\/h1>\n?/s, ''));

function buildHtmlDocument(contentHtml, includeToolbar) {
	const toolbar = includeToolbar
		? `<div class="viewer-toolbar"><span class="toolbar-title">${title}</span><div class="toolbar-actions"><button type="button" onclick="document.documentElement.classList.toggle('dark')">Tema Claro/Oscuro</button><button type="button" class="primary" onclick="window.print()">Imprimir / Guardar PDF</button></div></div>`
		: '';

	const cleanContent = stripLeadingH1(contentHtml);
	let mainHtml;
	if (hasHeroBanner && tocHtml) {
		const heroSplit = cleanContent.match(/^([\s\S]*?<\/div>\s*(?:<hr\s*\/?>)?\s*)/i);
		mainHtml = heroSplit
			? `${heroSplit[1]}\n${tocHtml}\n${cleanContent.slice(heroSplit[1].length)}`
			: `${tocHtml}\n${cleanContent}`;
	} else {
		mainHtml = `${coverHtml}\n${tocHtml}\n${cleanContent}`;
	}

	return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>${hljsCss}</style>
<style>${css}</style>
</head>
<body>
${toolbar}
<div class="doc-shell">
<main>${mainHtml}</main>
</div>
<script>
${mermaidScript}
window.__mermaidDone = false;
(async () => {
	try {
		if (window.mermaid) {
			mermaid.initialize({ startOnLoad: false, securityLevel: 'loose', theme: 'base' });
			await mermaid.run({ querySelector: '.mermaid' });
		}
	} catch (err) {
		console.error('Mermaid error:', err);
	} finally {
		window.__mermaidDone = true;
	}
})();
</script>
</body>
</html>`;
}

mkdirSync(outDir, { recursive: true });
const baseName = basename(src, '.md');
const pdfPath = join(outDir, `${baseName}.pdf`);

if (emitHtml) {
	const htmlPath = join(outDir, `${baseName}.html`);
	writeFileSync(htmlPath, buildHtmlDocument(body, true), 'utf8');
	console.log(htmlPath);
}

const browsers = [
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
	'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
	'/usr/bin/google-chrome',
	'/usr/bin/chromium',
	'/usr/bin/chromium-browser',
];
const browser = browsers.find(existsSync);
if (!browser) throw new Error('No se encontro Chrome ni Edge instalado en rutas estandar');

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const barStyle =
	'font-family:Segoe UI,system-ui,sans-serif;font-size:8px;color:#64748b;width:100%;padding:0 25mm;display:flex;justify-content:space-between;align-items:center;';

const tmp = mkdtempSync(join(tmpdir(), 'md2pdf-'));
const b = await puppeteer.launch({
	executablePath: browser,
	headless: true,
	userDataDir: join(tmp, 'profile'),
	args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

try {
	const page = await b.newPage();
	await page.setContent(buildHtmlDocument(bodyForPdf, false), { waitUntil: 'load', timeout: 15000 });
	await page.waitForFunction('window.__mermaidDone === true', { timeout: 15000 }).catch(() => {});
	// Espera breve (max 3s) por imagenes remotas opcionales como badges shields.io
	await page.evaluate(() => Promise.race([
		Promise.all(Array.from(document.images).map((img) => img.complete ? null : new Promise((r) => { img.onload = r; img.onerror = r; }))),
		new Promise((r) => setTimeout(r, 3000)),
	]));

	await page.pdf({
		path: pdfPath,
		format,
		printBackground: true,
		displayHeaderFooter: true,
		margin: { top: '25mm', bottom: '25mm', left: '25mm', right: '25mm' },
		headerTemplate: `<div style="${barStyle}"><span style="color:#0f766e;font-weight:700;letter-spacing:.08em;">${esc(brand || title)}</span><span>${brand ? esc(title) : ''}</span></div>`,
		footerTemplate: `<div style="${barStyle}"><span>${esc(date)}</span><span>Página <span class="pageNumber"></span> de <span class="totalPages"></span></span></div>`,
	});
} finally {
	await b.close();
	rmSync(tmp, { recursive: true, force: true });
}

console.log(pdfPath);
