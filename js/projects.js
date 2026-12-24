/*
 * Projects section: "View Details" opens a pop-up with the project's full details.
 * Each card keeps its details in a hidden .pj-details block, so the content lives in index.html.
 */
(function () {
	'use strict';

	var grid = document.querySelector('.pj-grid');
	if (!grid) return;

	var modal = document.createElement('div');
	modal.className = 'pj-modal';
	modal.innerHTML =
		'<div class="pj-dialog" role="dialog" aria-modal="true" aria-labelledby="pj-dialog-title" tabindex="-1">' +
		'<button type="button" class="pj-close" aria-label="Close details">&times;</button>' +
		'<div class="pj-dialog-content"></div></div>';
	document.body.appendChild(modal);

	var dialog = modal.querySelector('.pj-dialog');
	var content = modal.querySelector('.pj-dialog-content');
	var lastButton = null;

	function open(card, button) {
		var img = card.querySelector('.pj-img');
		var title = card.querySelector('h3').textContent;
		var btns = card.querySelector('.pj-btns').cloneNode(true);
		var details = btns.querySelector('.pj-more');
		if (details) details.parentNode.removeChild(details);

		content.innerHTML =
			(img ? img.outerHTML : '') +
			'<div class="pj-dialog-body"><h3 id="pj-dialog-title"></h3>' +
			card.querySelector('.pj-tags').outerHTML +
			card.querySelector('.pj-details').innerHTML +
			'</div>';
		content.querySelector('#pj-dialog-title').textContent = title;
		// A picture that has not loaded yet (see js/lazy-bg.js) loads now.
		var pending = content.querySelectorAll('[data-bg]');
		for (var pb = 0; pb < pending.length; pb++) {
			pending[pb].style.backgroundImage = 'url("' + pending[pb].getAttribute('data-bg') + '")';
			pending[pb].removeAttribute('data-bg');
		}
		content.querySelector('.pj-dialog-body').appendChild(btns);

		lastButton = button;
		modal.classList.add('pj-open');
		document.body.style.overflow = 'hidden';
		dialog.scrollTop = 0;
		dialog.focus();
	}

	function close() {
		modal.classList.remove('pj-open');
		document.body.style.overflow = '';
		if (lastButton) lastButton.focus();
	}

	grid.addEventListener('click', function (e) {
		var b = e.target.closest ? e.target.closest('.pj-more') : null;
		if (!b) return;
		open(b.closest('.pj-card'), b);
	});

	modal.addEventListener('click', function (e) {
		if (e.target === modal || (e.target.closest && e.target.closest('.pj-close'))) close();
	});

	document.addEventListener('keydown', function (e) {
		if (!modal.classList.contains('pj-open')) return;
		if (e.key === 'Escape') { close(); return; }
		// Keep keyboard focus inside the pop-up while it is open.
		if (e.key === 'Tab') {
			var f = dialog.querySelectorAll('a[href], button');
			if (!f.length) return;
			var first = f[0], last = f[f.length - 1];
			if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { e.preventDefault(); last.focus(); }
			else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
		}
	});

	/* ---------------------------------------------------------------
	 * Clickable technology tags: clicking a tag lights it up in the theme
	 * color; clicking it again turns it off. Nothing is hidden or opened.
	 * ------------------------------------------------------------- */
	var tagItems = document.querySelectorAll('.pj-grid .pj-tags li');
	for (var t = 0; t < tagItems.length; t++) {
		var li = tagItems[t];
		var name = li.textContent.replace(/\s+/g, ' ').trim();
		li.innerHTML = '';
		var b = document.createElement('button');
		b.type = 'button';
		b.className = 'pj-tag';
		b.textContent = name;
		b.setAttribute('aria-pressed', 'false');
		li.appendChild(b);
	}

	function toggleTag(e) {
		var b = e.target.closest ? e.target.closest('.pj-tag') : null;
		if (!b) return;
		var on = !b.parentNode.classList.contains('pj-tag-on');
		b.parentNode.classList.toggle('pj-tag-on', on);
		b.setAttribute('aria-pressed', String(on));
	}

	grid.addEventListener('click', toggleTag);
	modal.addEventListener('click', toggleTag);
})();
