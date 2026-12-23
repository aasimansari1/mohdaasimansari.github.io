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
	 * Clickable technology tags: clicking a tag (for example Python) shows only
	 * the projects that use it. Clicking it again, or "Show all", shows every project.
	 * ------------------------------------------------------------- */
	var cards = grid.querySelectorAll('.pj-card');
	var activeTag = '';

	function key(text) { return text.replace(/\s+/g, ' ').trim().toLowerCase(); }

	// Turn each tag into a button.
	var tagItems = document.querySelectorAll('.pj-grid .pj-tags li');
	for (var t = 0; t < tagItems.length; t++) {
		var li = tagItems[t];
		var name = li.textContent.replace(/\s+/g, ' ').trim();
		li.setAttribute('data-tag', key(name));
		li.innerHTML = '';
		var b = document.createElement('button');
		b.type = 'button';
		b.className = 'pj-tag';
		b.textContent = name;
		b.setAttribute('aria-pressed', 'false');
		b.title = 'Show projects that use ' + name;
		li.appendChild(b);
	}

	// The line above the cards: "Showing 3 projects that use Python · Show all".
	var bar = document.createElement('div');
	bar.className = 'pj-filter';
	bar.setAttribute('role', 'status');
	bar.innerHTML = '<span class="pj-filter-text"></span>' +
		'<button type="button" class="pj-btn pj-show-all">Show all projects</button>';
	grid.parentNode.insertBefore(bar, grid);

	function filter(tagKey, label) {
		activeTag = tagKey === activeTag ? '' : tagKey;
		var shown = 0;
		for (var i = 0; i < cards.length; i++) {
			var has = !activeTag || !!cards[i].querySelector('.pj-tags li[data-tag="' + activeTag + '"]');
			cards[i].classList.toggle('pj-hide', !has);
			if (has) shown++;
		}
		var all = document.querySelectorAll('.pj-grid .pj-tags li[data-tag]');
		for (var k = 0; k < all.length; k++) {
			var on = !!activeTag && all[k].getAttribute('data-tag') === activeTag;
			all[k].classList.toggle('pj-tag-on', on);
			all[k].firstChild.setAttribute('aria-pressed', String(on));
		}
		bar.classList.toggle('pj-filter-on', !!activeTag);
		if (activeTag) {
			var text = bar.querySelector('.pj-filter-text');
			text.textContent = 'Showing ' + shown + (shown === 1 ? ' project' : ' projects') + ' that use ';
			var bold = document.createElement('b');
			bold.textContent = label;
			text.appendChild(bold);
		}
	}

	function scrollToProjects() {
		var top = bar.getBoundingClientRect().top + window.pageYOffset - 110;
		if (window.pageYOffset > top || bar.getBoundingClientRect().top < 0) {
			window.scrollTo({ top: top, behavior: 'smooth' });
		}
	}

	grid.addEventListener('click', function (e) {
		var b = e.target.closest ? e.target.closest('.pj-tag') : null;
		if (!b) return;
		filter(b.parentNode.getAttribute('data-tag'), b.textContent);
		scrollToProjects();
	});

	bar.querySelector('.pj-show-all').addEventListener('click', function () { filter('', ''); });

	// Tags inside the "View Details" pop-up work the same way: close it, then filter.
	modal.addEventListener('click', function (e) {
		var b = e.target.closest ? e.target.closest('.pj-tag') : null;
		if (!b) return;
		var tagKey = b.parentNode.getAttribute('data-tag');
		close();
		if (tagKey !== activeTag) filter(tagKey, b.textContent);
		scrollToProjects();
	});
})();
