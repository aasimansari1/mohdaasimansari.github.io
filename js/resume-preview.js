/* "View Resume": shows the resume (Google Drive) in a pop-up on the page, with Download and
   Open in new tab. Any element with data-resume-preview opens it. */
(function () {
	var ID = '1tm-pyCWOhEqmw44GGa3XusFrINdJTzXf';
	var PREVIEW = 'https://drive.google.com/file/d/' + ID + '/preview';
	var VIEW = 'https://drive.google.com/file/d/' + ID + '/view?usp=drive_link';
	var DOWNLOAD = 'https://drive.google.com/uc?export=download&id=' + ID;

	var overlay = null, frame = null, lastFocus = null;

	function build() {
		overlay = document.createElement('div');
		overlay.className = 'rp-overlay';
		overlay.innerHTML =
			'<div class="rp-box" role="dialog" aria-modal="true" aria-labelledby="rp-title">' +
			'<div class="rp-head">' +
			'<h2 id="rp-title">Resume: Mohd Aasim Ansari</h2>' +
			'<a class="rp-act" href="' + DOWNLOAD + '" target="_blank" rel="noopener">Download</a>' +
			'<a class="rp-act rp-newtab" href="' + VIEW + '" target="_blank" rel="noopener">Open in new tab</a>' +
			'<button type="button" class="rp-close" aria-label="Close resume">&times;</button>' +
			'</div>' +
			'<div class="rp-frame"><div class="rp-loading">Loading resume...</div></div>' +
			'</div>';
		document.body.appendChild(overlay);
		overlay.querySelector('.rp-close').addEventListener('click', close);
		overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
	}

	function open() {
		if (!overlay) build();
		lastFocus = document.activeElement;
		if (!frame) {
			frame = document.createElement('iframe');
			frame.title = 'Resume of Mohd Aasim Ansari';
			frame.src = PREVIEW;
			frame.setAttribute('allow', 'autoplay');
			overlay.querySelector('.rp-frame').appendChild(frame);
		}
		overlay.classList.add('rp-open');
		document.documentElement.style.overflow = 'hidden';
		overlay.querySelector('.rp-close').focus();
	}

	function close() {
		if (!overlay || !overlay.classList.contains('rp-open')) return;
		overlay.classList.remove('rp-open');
		document.documentElement.style.overflow = '';
		if (lastFocus && lastFocus.focus) lastFocus.focus();
	}

	document.addEventListener('click', function (e) {
		var t = e.target.closest ? e.target.closest('[data-resume-preview]') : null;
		if (!t) return;
		e.preventDefault();
		open();
	});
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape') close();
	});

	window.ResumePreview = { open: open, close: close };
})();
