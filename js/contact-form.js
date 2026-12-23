/*
 * "Get In Touch" contact form.
 *
 * Messages are sent with Formspree (https://formspree.io), which emails them to you.
 * Put your Formspree form ID here, for example 'xyzabcde'
 * (from the form's endpoint https://formspree.io/f/xyzabcde).
 * While it is empty, "Send Message" opens the visitor's email app with the
 * message already written, addressed to TO_EMAIL.
 */
(function () {
	'use strict';

	var FORMSPREE_ID = 'xnpvoldz';
	var TO_EMAIL = 'mohdaasimansari2003@gmail.com';
	var MAX_MESSAGE = 2000;

	var form = document.getElementById('contact-form');
	if (!form) return;

	var card = form.parentNode;
	var fields = {
		name: form.querySelector('#cf-name'),
		email: form.querySelector('#cf-email'),
		subject: form.querySelector('#cf-subject'),
		message: form.querySelector('#cf-message')
	};
	var sendBtn = form.querySelector('.cf-send');
	var sendHtml = sendBtn.innerHTML;
	var status = form.querySelector('.cf-status');
	var count = form.querySelector('.cf-count');
	var done = card.querySelector('.cf-done');

	function errorBox(input) {
		return input.parentNode.querySelector('.cf-error');
	}

	function check(input) {
		var v = input.value.trim();
		var msg = '';
		if (input === fields.name && v.length < 2) msg = 'Please enter your name.';
		else if (input === fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'Please enter a valid email address.';
		else if (input === fields.subject && v.length < 2) msg = 'Please add a subject.';
		else if (input === fields.message && v.length < 10) msg = 'Please write a message (at least 10 characters).';
		errorBox(input).textContent = msg;
		input.classList.toggle('cf-bad', Boolean(msg));
		input.setAttribute('aria-invalid', msg ? 'true' : 'false');
		return !msg;
	}

	Object.keys(fields).forEach(function (k) {
		var input = fields[k];
		input.addEventListener('blur', function () { if (input.value) check(input); });
		input.addEventListener('input', function () { if (input.classList.contains('cf-bad')) check(input); });
	});

	function updateCount() {
		count.textContent = fields.message.value.length + ' / ' + MAX_MESSAGE;
	}
	fields.message.maxLength = MAX_MESSAGE;
	fields.message.addEventListener('input', updateCount);
	updateCount();

	function showStatus(html) {
		status.innerHTML = html;
		status.className = 'cf-status cf-fail cf-show';
	}

	function busy(on) {
		sendBtn.disabled = on;
		sendBtn.innerHTML = on ? '<span class="cf-spin" aria-hidden="true"></span> Sending...' : sendHtml;
	}

	function success(name) {
		form.reset();
		updateCount();
		form.style.display = 'none';
		done.querySelector('.cf-who').textContent = name ? ', ' + name.split(' ')[0] : '';
		done.classList.add('cf-show');
		done.setAttribute('tabindex', '-1');
		done.focus();
	}

	function mailtoLink(v) {
		var body = v.message + '\n\n— ' + v.name + ' (' + v.email + ')';
		return 'mailto:' + TO_EMAIL + '?subject=' + encodeURIComponent(v.subject) + '&body=' + encodeURIComponent(body);
	}

	form.addEventListener('submit', function (e) {
		e.preventDefault();
		status.className = 'cf-status';
		var ok = true, first = null;
		Object.keys(fields).forEach(function (k) {
			if (!check(fields[k])) { ok = false; first = first || fields[k]; }
		});
		if (!ok) { first.focus(); return; }

		var v = {
			name: fields.name.value.trim(),
			email: fields.email.value.trim(),
			subject: fields.subject.value.trim(),
			message: fields.message.value.trim()
		};

		// Bots fill the hidden field; people never see it.
		if (form.querySelector('.cf-trap input').value) { success(''); return; }

		if (!FORMSPREE_ID || !window.fetch) {
			window.location.href = mailtoLink(v);
			return;
		}

		var data = new FormData();
		data.append('name', v.name);
		data.append('email', v.email);
		data.append('subject', v.subject);
		data.append('message', v.message);
		data.append('_subject', 'Portfolio message: ' + v.subject);

		busy(true);
		fetch('https://formspree.io/f/' + encodeURIComponent(FORMSPREE_ID), {
			method: 'POST',
			body: data,
			headers: { Accept: 'application/json' }
		}).then(function (res) {
			return res.json().catch(function () { return {}; }).then(function (json) {
				busy(false);
				if (res.ok) { success(v.name); return; }
				var reason = json && json.errors && json.errors.length
					? json.errors.map(function (x) { return x.message; }).join(' ')
					: 'The message could not be sent.';
				showStatus(esc(reason) + ' You can also <a href="' + mailtoLink(v) + '">email me directly</a>.');
			});
		}, function () {
			busy(false);
			showStatus('Could not connect. Check your internet connection and try again, or <a href="' + mailtoLink(v) + '">email me directly</a>.');
		});
	});

	done.querySelector('.cf-again').addEventListener('click', function () {
		done.classList.remove('cf-show');
		form.style.display = '';
		fields.name.focus();
	});

	function esc(s) {
		return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	}
})();
