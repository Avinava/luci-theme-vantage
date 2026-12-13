/* The component gallery (dev only, served by dev/e2e/harness.js at /?page=kit).
   Every shared component of the dashboard, drawn by the real modules (vantage.kit, the app's
   stylesheet and the theme's) with documentation values, so one page shows them all in
   one mode (?mode=light|dark, ?text=100|125|150) and a test can walk them.

   window.__galleryReady resolves when the page is drawn; window.__gallery lists
   [ { id, title, root } ] for the checks in run.js. A component lands here before
   it lands on a page (CONTRIBUTING.md); the app is styled by tokens alone (AGENTS.md rule 7). */
(function() {
	'use strict';

	/* the stylesheet as the dashboard adopts it, so the Text size scales its window widths */
	function loadCss() {
		return fetch(L.resource('vantage/app.css') + '?v=' + L.env.resource_version).then(function(r) { if (!r.ok) throw new Error('app.css: ' + r.status); return r.text(); }).then(function(text) {
			var sheet = new CSSStyleSheet();
			sheet.replaceSync(text);
			document.adoptedStyleSheets = document.adoptedStyleSheets.concat([ sheet ]);
			if (window.vantageText) window.vantageText.adopt(sheet);
		});
	}

	var chrome = document.createElement('style');
	chrome.textContent =
		'body { margin: 0; background: var(--bg, #e9ecef); }' +
		'.gal { display: grid; gap: 1rem; padding: 1rem; grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr)); }' +
		'.gal-sec { background: var(--vt-surface); color: var(--vt-text); border: 1px solid var(--vt-line); border-radius: var(--vt-r); padding: var(--vt-sp-4); min-width: 0; }' +
		'.gal-sec > h2 { margin: 0 0 var(--vt-sp-4); font-size: var(--vt-fs-md); }' +
		'.gal-row { display: flex; flex-wrap: wrap; gap: var(--vt-sp-3); align-items: center; margin-bottom: var(--vt-sp-3); }';
	document.head.appendChild(chrome);

	function section(list, id, title, children) {
		var root = E('section', { 'class': 'gal-sec', 'id': 'gal-' + id, 'aria-label': title }, [ E('h2', {}, [ title ]) ].concat(children));
		list.push({ id: id, title: title, root: root });
		return root;
	}
	function row(children) { return E('div', { 'class': 'gal-row' }, children); }

	window.__galleryReady = Promise.all([ L.require('vantage.kit'), L.require('vantage.wifi'), L.require('vantage.fmt'), loadCss() ]).then(function(m) {
		var kit = m[0], wifi = m[1], fmt = m[2];
		var list = [];
		var series = [ 1, 3, 2, 5, 4, 6, 3, 7, 5, 8, 6, 9 ].map(function(v, i) { return [ Date.now() - (12 - i) * 5000, v * 1e6, v * 4e5 ]; });
		var client = { mac: '02:00:5E:00:53:01', icon: 'phone' };

		section(list, 'buttons', 'Buttons', [
			row([
				E('button', { 'type': 'button', 'class': 'vt-btn' }, [ 'Default' ]),
				E('button', { 'type': 'button', 'class': 'vt-btn vt-btn-primary' }, [ 'Primary' ]),
				E('button', { 'type': 'button', 'class': 'vt-btn vt-btn-ghost' }, [ kit.icon('pencil'), E('span', {}, [ 'Ghost with icon' ]) ]),
				E('button', { 'type': 'button', 'class': 'vt-btn', 'disabled': 'disabled' }, [ 'Disabled' ])
			])
		]);

		section(list, 'fields', 'Fields', [
			row([ E('select', { 'class': 'vt-select', 'aria-label': 'Select' }, [ E('option', {}, [ 'All networks' ]), E('option', {}, [ 'Guest' ]) ]) ]),
			row([ E('label', { 'class': 'vt-filter' }, [ kit.icon('search'), E('input', { 'class': 'vt-filter-input', 'type': 'text', 'placeholder': 'Filter clients', 'aria-label': 'Filter clients' }) ]) ]),
			E('div', { 'class': 'vt-rename' }, [ E('input', { 'class': 'vt-rename-input', 'type': 'text', 'value': 'Living room', 'aria-label': 'Name' }) ])
		]);

		section(list, 'pills', 'Pills and badges', [
			row([ kit.pill('Muted'), kit.pill('Accent', 'accent'), kit.pill('Warning', 'warn'), kit.apPill('Hall access point') ]),
			row([ kit.bandBadge('2g'), kit.bandBadge('5g'), kit.bandBadge('6g') ])
		]);

		section(list, 'signal', 'Signal, chart and avatars', [
			row([ [ -45, -60, -72, -83 ].map(function(dbm) { return kit.signalGlyph(wifi.signal(dbm)); }) ]),
			E('div', { 'style': 'width: 14rem' }, [ kit.sparkline(series, [ 1, 2 ], 0, 'vt-spark-5g', {}) ]),
			row([ kit.avatar(client), kit.avatar(client, true), kit.rateLine(4.2e6, 0.8e6) ])
		]);

		section(list, 'tile', 'Tile, details and key values', [
			E('section', { 'class': 'vt-tile' }, [
				kit.tileHead('wifi', 'Wireless networks', [ kit.pill('3 on', 'accent') ]),
				E('dl', { 'class': 'vt-kvs' }, [ kit.kv('Channel', '36 (80 MHz)'), kit.kv('BSSID', '02:00:5E:00:53:A1', true), kit.kv('Noise', null) ])
			])
		]);

		section(list, 'cards', 'Detail cards and notices', [
			E('div', { 'class': 'vt-dgrid' }, [
				E('div', { 'class': 'vt-dcard' }, [ E('div', { 'class': 'vt-dcard-label' }, [ 'Signal' ]), E('div', { 'class': 'vt-dcard-value' }, [ '-58 dBm' ]), E('div', { 'class': 'vt-dcard-sub' }, [ 'Good' ]) ]),
				E('div', { 'class': 'vt-dcard' }, [ E('div', { 'class': 'vt-dcard-label' }, [ 'Rate' ]), E('div', { 'class': 'vt-dcard-value' }, [ '866 Mbit/s' ]), E('div', { 'class': 'vt-dcard-sub' }, [ 'HE 80 MHz' ]) ])
			]),
			E('div', { 'class': 'vt-banner vt-banner-muted' }, [ kit.icon('info'), E('span', {}, [ 'Connected to a paired access point.' ]) ]),
			E('div', { 'class': 'vt-empty' }, [ kit.icon('wifi'), E('p', { 'class': 'vt-empty-title' }, [ 'Not connected' ]), E('p', {}, [ 'This station is not associated right now.' ]) ])
		]);

		section(list, 'rows', 'Rows', [
			E('button', { 'type': 'button', 'class': 'vt-talk-row' }, [
				E('span', { 'class': 'vt-talk-rank vt-tn' }, [ '1' ]), kit.avatar(client, true),
				E('span', { 'class': 'vt-talk-main' }, [
					E('span', { 'class': 'vt-talk-top' }, [ E('span', { 'class': 'vt-talk-name' }, [ 'Phone' ]) ]),
					E('span', { 'class': 'vt-talk-bar' }, [ E('span', { 'class': 'vt-talk-fill', 'style': 'width: 60%' }) ]),
					E('span', { 'class': 'vt-talk-sub vt-tn' }, [ E('b', {}, [ fmt.bits(5e6) ]), E('span', { 'class': 'vt-talk-share' }, [ '60%' ]) ])
				])
			]),
			E('div', { 'class': 'vt-clients' }, [ E('div', { 'class': 'vt-table-wrap' }, [ E('table', { 'class': 'vt-ctable' }, [ E('tbody', {}, [
				E('tr', { 'class': 'vt-row', 'tabindex': '0' }, [ E('td', {}, [ 'Tablet' ]), E('td', {}, [ kit.bandBadge('5g') ]), E('td', {}, [ '-61 dBm' ]) ])
			]) ]) ]) ])
		]);

		var page = E('div', { 'class': 'vt-app' }, [ E('div', { 'class': 'vt-body' }, [ E('div', { 'class': 'gal' }, list.map(function(s) { return s.root; })) ]) ]);
		document.getElementById('maincontent').appendChild(page);
		window.__gallery = list;
		return list.length;
	});

	/* ------------------------------------------------------------ audit */
	/* window.__galleryAudit() looks at every component as drawn, in the mode and width the page was
	   loaded in, and lists what a person would trip on: text below its contrast minimum, text that
	   spills out of its box, a control smaller than the touch minimum. [] is clean. */
	var canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
	var g2d = canvas.getContext('2d', { willReadFrequently: true });
	var rgbaOf = {};
	/* any CSS colour (color-mix, oklab, rgb) as [r, g, b, a], by painting a pixel */
	function rgba(css) {
		if (rgbaOf[css]) return rgbaOf[css];
		g2d.clearRect(0, 0, 1, 1);
		g2d.fillStyle = '#000'; g2d.fillStyle = css;
		g2d.fillRect(0, 0, 1, 1);
		var d = g2d.getImageData(0, 0, 1, 1).data;
		/* getImageData is straight (not premultiplied), 8 bits per channel */
		return (rgbaOf[css] = [ d[0], d[1], d[2], d[3] / 255 ]);
	}
	function over(top, bottom) {
		var a = top[3] + bottom[3] * (1 - top[3]);
		return a ? [ 0, 1, 2 ].map(function(i) { return (top[i] * top[3] + bottom[i] * bottom[3] * (1 - top[3])) / a; }).concat([ a ]) : [ 0, 0, 0, 0 ];
	}
	function backdrop(el) {
		var layers = [];
		for (var n = el; n && n.nodeType === 1; n = n.parentElement) layers.push(rgba(getComputedStyle(n).backgroundColor));
		var out = [ 255, 255, 255, 1 ];
		for (var i = layers.length - 1; i >= 0; i--) out = over(layers[i], out);
		return out;
	}
	function lum(c) {
		var v = [ 0, 1, 2 ].map(function(i) { var s = c[i] / 255; return s <= .03928 ? s / 12.92 : Math.pow((s + .055) / 1.055, 2.4); });
		return .2126 * v[0] + .7152 * v[1] + .0722 * v[2];
	}
	function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
	function label(el) {
		var cls = String(el.getAttribute('class') || '').split(' ')[0];
		return el.tagName.toLowerCase() + (cls ? '.' + cls : '');
	}

	window.__galleryAudit = function() {
		var found = [];
		var scope = document.querySelector('.gal');
		Array.prototype.forEach.call(scope.querySelectorAll('*'), function(el) {
			if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') return;
			var cs = getComputedStyle(el), rect = el.getBoundingClientRect();
			if (rect.width === 0 || rect.height === 0 || cs.visibility === 'hidden') return;
			/* text it draws itself */
			var own = Array.prototype.filter.call(el.childNodes, function(n) { return n.nodeType === 3 && n.nodeValue.trim(); });
			if (own.length && !el.closest('[disabled]') && !el.closest('.gal-sec > h2')) {
				var fg = rgba(cs.color), bg = backdrop(el);
				var size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight, 10) >= 700;
				var large = size >= 24 || (size >= 18.66 && bold);
				var onBg = over(fg, [ bg[0], bg[1], bg[2], 1 ]);
				var r = ratio(onBg, bg);
				if (r < (large ? 3 : 4.5)) found.push({ kind: 'contrast', el: label(el), text: own[0].nodeValue.trim().slice(0, 24), ratio: +r.toFixed(2) });
				/* text spilling out of its box (an ellipsis or a clip is the component's own choice) */
				if (cs.overflowX === 'visible' && el.scrollWidth > el.clientWidth + 1 && cs.display !== 'inline')
					found.push({ kind: 'spill', el: label(el), text: own[0].nodeValue.trim().slice(0, 24), over: el.scrollWidth - el.clientWidth });
			}
			/* a control the finger or pointer has to find */
			if (el.matches('button, a[href], select, input:not([type=hidden]), [tabindex="0"]') && !el.disabled) {
				var min = matchMedia('(pointer: coarse)').matches ? 44 : 24;
				if (rect.width < min - .5 || rect.height < min - .5) found.push({ kind: 'target', el: label(el), size: Math.round(rect.width) + 'x' + Math.round(rect.height), min: min });
			}
		});
		return found;
	};
})();
