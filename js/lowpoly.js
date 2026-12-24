/*
 * Low-poly 3D scene for the About section (no libraries, drawn on a <canvas>).
 * A floating low-poly island carries a live 3D bar chart; above it a faceted
 * "AI crystal" rotates, with small ML / AI / Data shapes orbiting it:
 * data -> insights -> intelligence. Colors follow the site theme (--st-accent).
 * The scene turns slowly, tilts toward the mouse, pauses when it is off screen
 * or the tab is hidden, and stays still for visitors who ask for reduced motion.
 */
(function () {
	'use strict';

	var box = document.querySelector('.lp-scene');
	if (!box) return;
	var canvas = box.querySelector('canvas');
	var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
	if (!ctx) return;
	var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* ---------- small vector helpers ---------- */
	function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
	function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
	function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
	function unit(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

	// Seeded random numbers, so the island has the same shape on every visit.
	var seed = 20031;
	function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

	/* ---------- low-poly meshes (y is up) ---------- */
	function boxMesh(w, h, d) {
		var x = w / 2, z = d / 2;
		return {
			v: [[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [-x, h, -z], [x, h, -z], [x, h, z], [-x, h, z]],
			f: [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]
		};
	}

	function icoMesh(r, stretchY, jitter) {
		var t = (1 + Math.sqrt(5)) / 2;
		var v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
		for (var i = 0; i < v.length; i++) {
			var p = v[i], l = Math.sqrt(dot(p, p));
			var k = r * (1 + (rnd() - 0.5) * jitter) / l;
			v[i] = [p[0] * k, p[1] * k * stretchY, p[2] * k];
		}
		return {
			v: v,
			f: [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
				[3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]
		};
	}

	function tetraMesh(s) {
		return { v: [[s, s, s], [-s, -s, s], [-s, s, -s], [s, -s, -s]], f: [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]] };
	}

	function octaMesh(s, sy) {
		return {
			v: [[s, 0, 0], [-s, 0, 0], [0, s * sy, 0], [0, -s * sy, 0], [0, 0, s], [0, 0, -s]],
			f: [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]
		};
	}

	function coneMesh(n, r, h) {
		var v = [], f = [], base = [];
		for (var i = 0; i < n; i++) {
			var a = i / n * Math.PI * 2;
			v.push([Math.cos(a) * r, 0, Math.sin(a) * r]);
			base.push(n - 1 - i);
		}
		v.push([0, h, 0]);
		for (var j = 0; j < n; j++) f.push([j, (j + 1) % n, n]);
		f.push(base);
		return { v: v, f: f };
	}

	// Floating island: a flat, slightly uneven top and a rocky point underneath.
	function islandMesh(n, r) {
		var v = [[0, 0.04, 0]], f = [], groups = [];
		for (var i = 0; i < n; i++) {
			var a = i / n * Math.PI * 2 + 0.2;
			var rr = r * (0.9 + rnd() * 0.18);
			v.push([Math.cos(a) * rr, (rnd() - 0.5) * 0.08, Math.sin(a) * rr]);
		}
		for (var k = 0; k < n; k++) {
			var b = k / n * Math.PI * 2 + 0.2 + Math.PI / n;
			var br = r * (0.72 + rnd() * 0.12);
			v.push([Math.cos(b) * br, -0.55 - rnd() * 0.15, Math.sin(b) * br]);
		}
		v.push([0.1, -1.55, -0.05]);
		var tip = v.length - 1;
		for (var j = 0; j < n; j++) {
			var t1 = 1 + j, t2 = 1 + (j + 1) % n, b1 = 1 + n + j, b0 = 1 + n + (j - 1 + n) % n;
			f.push([0, t2, t1]); groups.push('top');
			f.push([t1, t2, b1]); groups.push('side');
			f.push([t1, b1, b0]); groups.push('side');
			f.push([b0, b1, tip]); groups.push('under');
		}
		return { v: v, f: f, groups: groups };
	}

	/* ---------- colors ---------- */
	function parseColor(s) {
		s = (s || '').replace(/\s+/g, '');
		var m = /^#([0-9a-f]{6})$/i.exec(s);
		if (m) { var n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
		m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(s);
		if (m) return [parseInt(m[1] + m[1], 16), parseInt(m[2] + m[2], 16), parseInt(m[3] + m[3], 16)];
		m = /^rgba?\(([\d.]+),([\d.]+),([\d.]+)/i.exec(s);
		if (m) return [+m[1], +m[2], +m[3]];
		return [255, 189, 57];
	}
	function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
	function rgb(c, light, alpha) {
		var r = Math.min(255, Math.round(c[0] * light)), g = Math.min(255, Math.round(c[1] * light)), b = Math.min(255, Math.round(c[2] * light));
		return alpha === undefined ? 'rgb(' + r + ',' + g + ',' + b + ')' : 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
	}

	var accent = [255, 189, 57];
	function readAccent() {
		accent = parseColor(getComputedStyle(document.documentElement).getPropertyValue('--st-accent'));
	}

	/* ---------- the scene ---------- */
	var island = islandMesh(9, 2.3);
	var crystal = icoMesh(0.62, 1.35, 0.28);
	var BAR_X = [-1.2, -0.6, 0, 0.6, 1.2];
	var BAR_H = [0.55, 0.95, 0.75, 1.3, 1.05];
	var barMesh = boxMesh(0.36, 1, 0.36);
	var tree = coneMesh(6, 0.26, 0.75);
	var rock = octaMesh(0.2, 0.55);
	var CRYSTAL_POS = [0, 2.55, -0.45];
	var SATS = [
		{ mesh: tetraMesh(0.14), label: 'ML', phase: 0 },
		{ mesh: octaMesh(0.19, 1), label: 'AI', phase: 2.1 },
		{ mesh: boxMesh(0.24, 0.24, 0.24), label: 'Data', phase: 4.2 }
	];

	// Side islands, shown on wide screens: an SQL database (left) and a neural network (right).
	function prismMesh(n, r, h) {
		var v = [], f = [], top = [], bottom = [];
		for (var i = 0; i < n; i++) {
			var a = i / n * Math.PI * 2;
			v.push([Math.cos(a) * r, 0, Math.sin(a) * r]);
			v.push([Math.cos(a) * r, h, Math.sin(a) * r]);
		}
		for (var j = 0; j < n; j++) {
			var k = (j + 1) % n;
			f.push([j * 2, k * 2, k * 2 + 1, j * 2 + 1]);
			bottom.push(j * 2);
			top.push((n - 1 - j) * 2 + 1);
		}
		f.push(bottom, top);
		return { v: v, f: f };
	}
	var smallIsland = islandMesh(7, 1.25);
	var dbDisk = prismMesh(8, 0.5, 0.26);
	var nnNode = octaMesh(0.13, 1);
	var LEFT = [-4.6, -0.35, 0.3];
	var RIGHT = [4.6, 0.25, 0.2];
	var NN_LAYERS = [[-0.7, 2], [0, 3], [0.7, 2]];

	// Lines and labels added by objects() for the current frame (world coordinates).
	var links = [], labels = [];

	function islandColor(mesh) {
		return function (i) {
			var g = mesh.groups[i];
			if (g === 'top') return mix([46, 52, 58], accent, 0.22);
			if (g === 'side') return [58, 54, 50];
			return [34, 32, 31];
		};
	}

	function sideIslands(t, list) {
		var bobL = Math.sin(t * 0.9 + 1) * 0.1, bobR = Math.sin(t * 0.9 + 2.5) * 0.1;
		var L = [LEFT[0], LEFT[1] + bobL, LEFT[2]], R = [RIGHT[0], RIGHT[1] + bobR, RIGHT[2]];

		list.push({ mesh: smallIsland, pos: L, scale: [1, 0.6, 1], color: islandColor(smallIsland) });
		for (var d = 0; d < 3; d++) {
			list.push({ mesh: dbDisk, pos: [L[0], L[1] + 0.03 + d * 0.33, L[2]], rotY: 0.2,
				color: function () { return mix([72, 92, 122], accent, 0.28); } });
		}
		labels.push({ p: [L[0], L[1] + 1.35, L[2]], text: 'SQL' });

		list.push({ mesh: smallIsland, pos: R, scale: [1, 0.6, 1], rotY: 1.4, color: islandColor(smallIsland) });
		var layers = [];
		for (var l = 0; l < NN_LAYERS.length; l++) {
			var nodes = [], count = NN_LAYERS[l][1];
			for (var n = 0; n < count; n++) {
				var y = R[1] + 1.0 + (n - (count - 1) / 2) * 0.45;
				var p = [R[0] + NN_LAYERS[l][0], y, R[2]];
				nodes.push(p);
				list.push({ mesh: nnNode, pos: p, rotY: t * 1.2 + l + n, color: function () { return mix([235, 235, 240], accent, 0.35); } });
			}
			layers.push(nodes);
		}
		for (var a = 0; a < layers.length - 1; a++) {
			for (var i = 0; i < layers[a].length; i++) {
				for (var j = 0; j < layers[a + 1].length; j++) links.push({ a: layers[a][i], b: layers[a + 1][j], alpha: 0.4 });
			}
		}
		labels.push({ p: [R[0], R[1] + 1.85, R[2]], text: 'Neural Net' });

		// Data flowing from the database to the chart, and from the chart to the network.
		links.push({ a: [L[0] + 0.9, L[1] + 0.4, L[2]], b: [-1.9, 0.25, 0.4], dash: true, alpha: 0.5, flow: t * 0.45 });
		links.push({ a: [1.9, 0.6, 0.4], b: [R[0] - 1.0, R[1] + 0.9, R[2]], dash: true, alpha: 0.5, flow: t * 0.45 + 0.5 });
	}

	function objects(t, wide) {
		var list = [];
		links = [];
		labels = [];
		if (wide) sideIslands(t, list);
		list.push({ mesh: island, pos: [0, 0, 0], color: islandColor(island) });
		for (var i = 0; i < BAR_X.length; i++) {
			var h = BAR_H[i] * (1 + 0.18 * Math.sin(t * 1.3 + i * 1.1));
			var col = mix(accent, [255, 255, 255], i % 2 ? 0.0 : 0.18);
			list.push({ mesh: barMesh, pos: [BAR_X[i], 0.02, 0.75], scale: [1, h, 1], color: (function (c) { return function () { return c; }; })(col), bar: true, top: h + 0.02 });
		}
		list.push({ mesh: tree, pos: [-1.65, 0, -0.55], color: function () { return mix([62, 120, 80], accent, 0.12); } });
		list.push({ mesh: tree, pos: [-1.2, 0, -1.25], scale: [0.8, 0.8, 0.8], color: function () { return mix([62, 120, 80], accent, 0.12); } });
		list.push({ mesh: tree, pos: [1.45, 0, -1.05], scale: [0.9, 1.1, 0.9], color: function () { return mix([62, 120, 80], accent, 0.12); } });
		list.push({ mesh: rock, pos: [1.75, 0.08, 0.15], rotY: 0.6, color: function () { return [110, 108, 104]; } });
		list.push({ mesh: rock, pos: [-0.25, 0.06, -1.5], scale: [0.7, 0.7, 0.7], rotY: 1.3, color: function () { return [96, 94, 90]; } });

		var bob = Math.sin(t * 1.1) * 0.12;
		list.push({ mesh: crystal, pos: [CRYSTAL_POS[0], CRYSTAL_POS[1] + bob, CRYSTAL_POS[2]], rotY: t * 0.7, rotX: 0.25,
			color: function () { return mix(accent, [255, 255, 255], 0.12); }, crystal: true });

		var crystalAt = [CRYSTAL_POS[0], CRYSTAL_POS[1] + bob, CRYSTAL_POS[2]];
		for (var s = 0; s < SATS.length; s++) {
			var a = t * 0.8 + SATS[s].phase;
			var sp = [CRYSTAL_POS[0] + Math.cos(a) * 1.45, CRYSTAL_POS[1] + bob + Math.sin(a + 1) * 0.35, CRYSTAL_POS[2] + Math.sin(a) * 1.45];
			list.push({ mesh: SATS[s].mesh, pos: sp, rotY: t * 1.5 + s, rotX: t * 1.1 + s,
				color: function () { return mix([235, 235, 240], accent, 0.25); } });
			links.push({ a: crystalAt, b: sp, dash: true, alpha: 0.45 });
			labels.push({ p: sp, text: SATS[s].label, above: 22 });
		}
		return list;
	}

	/* ---------- camera and drawing ---------- */
	var W = 0, H = 0;
	var D = 11;
	var CENTER_Y = 1.05;
	var LIGHT = unit([-0.55, 0.85, -0.6]);
	var mouseX = 0, mouseY = 0, curX = 0, curY = 0;

	function resize() {
		var r = box.getBoundingClientRect();
		var dpr = Math.min(window.devicePixelRatio || 1, 2);
		W = Math.max(1, r.width);
		H = Math.max(1, r.height);
		canvas.width = Math.round(W * dpr);
		canvas.height = Math.round(H * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	}

	function toCamera(p, yaw, pitch) {
		var x = p[0], y = p[1] - CENTER_Y, z = p[2];
		var cy = Math.cos(yaw), sy = Math.sin(yaw);
		var x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
		var cp = Math.cos(pitch), sp = Math.sin(pitch);
		return [x1, y * cp + z1 * sp, -y * sp + z1 * cp];
	}

	function project(c, f) {
		var k = f / (c[2] + D);
		return [W / 2 + c[0] * k, H / 2 - c[1] * k];
	}

	function local(obj, p) {
		var s = obj.scale || [1, 1, 1];
		var x = p[0] * s[0], y = p[1] * s[1], z = p[2] * s[2];
		if (obj.rotX) {
			var cx = Math.cos(obj.rotX), sx = Math.sin(obj.rotX);
			var y2 = y * cx - z * sx; z = y * sx + z * cx; y = y2;
		}
		if (obj.rotY) {
			var cy = Math.cos(obj.rotY), sy = Math.sin(obj.rotY);
			var x2 = x * cy + z * sy; z = -x * sy + z * cy; x = x2;
		}
		return [x + obj.pos[0], y + obj.pos[1], z + obj.pos[2]];
	}

	function draw(t) {
		curX += (mouseX - curX) * 0.06;
		curY += (mouseY - curY) * 0.06;
		// Wide screens show all three islands and sway gently; narrow ones show the
		// main island only and let it turn all the way round.
		var wide = W >= 700;
		var yaw = wide ? 0.38 * Math.sin(t * 0.22) + curX * 0.4 : t * 0.28 + curX * 0.55;
		var pitch = 0.4 + curY * 0.16;
		var halfW = wide ? 6.0 : 2.7, halfH = 2.75;
		var f = Math.min(H / 2 / halfH, W / 2 / halfW) * D * 0.92;
		var cam = [0, 0, -D];

		ctx.clearRect(0, 0, W, H);

		// Soft shadow far below the island.
		var sh = project(toCamera([0, -2.1, 0], yaw, pitch), f);
		var g = ctx.createRadialGradient(sh[0], sh[1], 0, sh[0], sh[1], f * 0.16);
		g.addColorStop(0, rgb(accent, 1, 0.16));
		g.addColorStop(1, rgb(accent, 1, 0));
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.ellipse(sh[0], sh[1], f * 0.18, f * 0.05, 0, 0, Math.PI * 2);
		ctx.fill();

		var objs = objects(t, wide);
		var faces = [];
		var barTops = [];

		for (var o = 0; o < objs.length; o++) {
			var obj = objs[o], mesh = obj.mesh;
			var cv = [], center = [0, 0, 0];
			for (var i = 0; i < mesh.v.length; i++) {
				var c = toCamera(local(obj, mesh.v[i]), yaw, pitch);
				cv.push(c);
				center[0] += c[0]; center[1] += c[1]; center[2] += c[2];
			}
			center = [center[0] / cv.length, center[1] / cv.length, center[2] / cv.length];

			for (var fi = 0; fi < mesh.f.length; fi++) {
				var idx = mesh.f[fi];
				var a = cv[idx[0]], b = cv[idx[1]], d = cv[idx[2]];
				var mid = [0, 0, 0];
				for (var q = 0; q < idx.length; q++) { mid[0] += cv[idx[q]][0]; mid[1] += cv[idx[q]][1]; mid[2] += cv[idx[q]][2]; }
				mid = [mid[0] / idx.length, mid[1] / idx.length, mid[2] / idx.length];
				var n = unit(cross(sub(b, a), sub(d, a)));
				if (dot(n, sub(mid, center)) < 0) n = [-n[0], -n[1], -n[2]]; // point the normal outward
				if (dot(n, sub(mid, cam)) >= 0) continue;                      // facing away: skip
				var light = 0.38 + 0.72 * Math.max(0, dot(n, LIGHT));
				if (obj.crystal) light += 0.12;
				var pts = [];
				for (var p = 0; p < idx.length; p++) pts.push(project(cv[idx[p]], f));
				faces.push({ z: mid[2], pts: pts, color: rgb(obj.color(fi), light) });
			}

			if (obj.bar) barTops.push(toCamera([obj.pos[0], obj.top + 0.12, obj.pos[2]], yaw, pitch));
		}

		// Painter's order: far faces first.
		faces.sort(function (x, y) { return y.z - x.z; });
		ctx.lineJoin = 'round';
		ctx.lineWidth = 1;
		for (var k = 0; k < faces.length; k++) {
			var fc = faces[k];
			ctx.beginPath();
			ctx.moveTo(fc.pts[0][0], fc.pts[0][1]);
			for (var m = 1; m < fc.pts.length; m++) ctx.lineTo(fc.pts[m][0], fc.pts[m][1]);
			ctx.closePath();
			ctx.fillStyle = fc.color;
			ctx.strokeStyle = fc.color;
			ctx.fill();
			ctx.stroke();
		}

		// Trend line over the bars.
		ctx.strokeStyle = 'rgba(255,255,255,0.85)';
		ctx.lineWidth = 2;
		ctx.beginPath();
		for (var bt = 0; bt < barTops.length; bt++) {
			var pt = project(barTops[bt], f);
			if (bt === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]);
		}
		ctx.stroke();
		ctx.fillStyle = '#fff';
		for (var bd = 0; bd < barTops.length; bd++) {
			var dp = project(barTops[bd], f);
			ctx.beginPath();
			ctx.arc(dp[0], dp[1], 3, 0, Math.PI * 2);
			ctx.fill();
		}

		// Links: dashed data paths (with a moving dot) and neural-network connections.
		ctx.lineWidth = 1.2;
		for (var s = 0; s < links.length; s++) {
			var ln = links[s];
			var pa = project(toCamera(ln.a, yaw, pitch), f), pb = project(toCamera(ln.b, yaw, pitch), f);
			ctx.setLineDash(ln.dash ? [4, 5] : []);
			ctx.strokeStyle = rgb(accent, 1, ln.alpha);
			ctx.beginPath();
			ctx.moveTo(pa[0], pa[1]);
			ctx.lineTo(pb[0], pb[1]);
			ctx.stroke();
			if (ln.flow !== undefined) {
				var u = ln.flow - Math.floor(ln.flow);
				ctx.fillStyle = rgb(accent, 1.15);
				ctx.beginPath();
				ctx.arc(pa[0] + (pb[0] - pa[0]) * u, pa[1] + (pb[1] - pa[1]) * u, 3.5, 0, Math.PI * 2);
				ctx.fill();
			}
		}
		ctx.setLineDash([]);

		// Labels.
		ctx.font = '600 12px Poppins, Arial, sans-serif';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		for (var l = 0; l < labels.length; l++) {
			var lc = toCamera(labels[l].p, yaw, pitch);
			var lp = project(lc, f);
			var tw = ctx.measureText(labels[l].text).width + 14;
			var lx = lp[0], ly = lp[1] - (labels[l].above || 0);
			ctx.globalAlpha = lc[2] < 0 || !labels[l].above ? 1 : 0.55;
			ctx.fillStyle = 'rgba(10,10,12,0.75)';
			ctx.strokeStyle = rgb(accent, 1, 0.8);
			ctx.lineWidth = 1;
			roundRect(lx - tw / 2, ly - 10, tw, 20, 10);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = '#fff';
			ctx.fillText(labels[l].text, lx, ly + 0.5);
			ctx.globalAlpha = 1;
		}
	}

	function roundRect(x, y, w, h, r) {
		ctx.beginPath();
		ctx.moveTo(x + r, y);
		ctx.lineTo(x + w - r, y);
		ctx.arcTo(x + w, y, x + w, y + r, r);
		ctx.lineTo(x + w, y + h - r);
		ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
		ctx.lineTo(x + r, y + h);
		ctx.arcTo(x, y + h, x, y + h - r, r);
		ctx.lineTo(x, y + r);
		ctx.arcTo(x, y, x + r, y, r);
		ctx.closePath();
	}

	/* ---------- animation loop ---------- */
	var t = 0.6, last = 0, running = false, visible = true, frame = 0;

	function tick(now) {
		if (!running) return;
		var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
		last = now;
		t += dt;
		if (frame++ % 30 === 0) readAccent();
		draw(t);
		requestAnimationFrame(tick);
	}

	function update() {
		var should = visible && !document.hidden && !reduceMotion;
		if (should && !running) { running = true; last = 0; requestAnimationFrame(tick); }
		if (!should) running = false;
	}

	box.addEventListener('pointermove', function (e) {
		var r = box.getBoundingClientRect();
		mouseX = ((e.clientX - r.left) / r.width - 0.5) * 2;
		mouseY = ((e.clientY - r.top) / r.height - 0.5) * 2;
		if (reduceMotion) { curX = mouseX; curY = mouseY; draw(t); }
	});
	box.addEventListener('pointerleave', function () { mouseX = 0; mouseY = 0; });

	var resizeTimer = null;
	window.addEventListener('resize', function () {
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(function () { resize(); draw(t); }, 120);
	});
	document.addEventListener('visibilitychange', update);
	if (window.IntersectionObserver) {
		new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; update(); }).observe(box);
	}
	// The theme can change at any time from the theme button.
	if (window.MutationObserver) {
		new MutationObserver(function () { readAccent(); if (!running) draw(t); })
			.observe(document.documentElement, { attributes: true, attributeFilter: ['data-site-theme', 'style'] });
	}

	resize();
	readAccent();
	draw(t);
	update();
})();
