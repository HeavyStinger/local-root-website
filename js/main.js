/* ====================================================
   THE LOCAL ROOT BELIZE — Main JavaScript
   ==================================================== */

document.addEventListener('DOMContentLoaded', function () {

  /* ---- Navbar scroll effect ---- */
  const navbar = document.getElementById('navbar');
  const markScrolled = function () {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', markScrolled, { passive: true });
  markScrolled(); // a reload can start part way down the page

  /* ---- Active nav link ---- */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(function (link) {
    const href = link.getAttribute('href');
    if (href && href.includes(currentPage) && currentPage !== '') {
      link.classList.add('active');
    }
  });

  /* ---- Mobile hamburger ---- */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', function () {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });
    // Close on link click
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      });
    });
  }

  /* ---- FAQ accordion ---- */
  document.querySelectorAll('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const item = btn.closest('.faq-item');
      const answer = item.querySelector('.faq-a');
      const isOpen = item.classList.contains('open');

      // Close all
      document.querySelectorAll('.faq-item').forEach(function (el) {
        el.classList.remove('open');
        el.querySelector('.faq-a').style.maxHeight = '0';
      });

      // Open clicked if it was closed
      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  /* ---- Smooth reveal on scroll ---- */
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(function (el) {
    el.style.opacity = '0';
    el.style.transform = 'translateY(22px)';
    el.style.transition = 'opacity 0.55s ease, transform 0.55s ease';
    observer.observe(el);
  });

  /* ---- Skeleton behind each lazy image until it arrives ---- */
  document.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
    if (img.complete) return;
    img.classList.add('skeleton');
    function done() { img.classList.remove('skeleton'); }
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  });

  /* ---- Booking form: one step at a time, sent by FormSubmit to audrey@thelocalrootbelize.com ---- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    const successMsg = document.getElementById('formSuccess');
    const endpoint = contactForm.getAttribute('data-endpoint');
    const steps = contactForm.querySelectorAll('.booking__step');
    const progress = contactForm.querySelector('.booking__progress');
    const tourGroups = contactForm.querySelectorAll('.tour-group');
    const backBtn = contactForm.querySelector('[data-back]');
    const nextBtn = contactForm.querySelector('[data-next]');
    const submitBtn = contactForm.querySelector('[type="submit"]');
    const errorMsg = document.getElementById('formError');
    const details = steps[steps.length - 1];
    const dateInput = document.getElementById('tourDate');
    const guestsInput = document.getElementById('guests');
    const codeSelect = document.getElementById('countryCode');
    const phoneInput = document.getElementById('whatsapp');
    const fewerBtn = contactForm.querySelector('[data-step="-1"]');
    const submitLabel = submitBtn.textContent;
    let current = 0;
    let picked = null; // the option already selected on the step in view

    function showStep(index) {
      current = index;
      errorMsg.hidden = true;
      picked = steps[index].querySelector('input[type="radio"]:checked');
      steps.forEach(function (step, i) { step.hidden = i !== index; });
      Array.from(progress.children).forEach(function (item, i) {
        if (i === index) item.setAttribute('aria-current', 'step');
        else item.removeAttribute('aria-current');
      });
      backBtn.hidden = index === 0;
      nextBtn.hidden = index === steps.length - 1;
      submitBtn.hidden = !nextBtn.hidden;
    }

    function goTo(index) {
      contactForm.dataset.direction = index > current ? 'next' : 'back'; // which way the step slides in
      showStep(index);
      steps[index].querySelector('legend').focus({ preventScroll: true });
      if (contactForm.getBoundingClientRect().top < navbar.offsetHeight) contactForm.scrollIntoView();
    }

    // Only the tours of the chosen trip type can be seen or picked
    function showTours() {
      const type = new FormData(contactForm).get('tripType');
      tourGroups.forEach(function (group) {
        const match = group.dataset.type === type;
        group.hidden = group.disabled = !match;
        if (!match) group.querySelectorAll('input').forEach(function (input) { input.checked = false; });
      });
    }

    // What is wrong with one of the details fields, or '' when nothing is
    function problemWith(field) {
      const value = field.value.trim();
      if (field === phoneInput) return phoneProblem(value);
      if (field === guestsInput) {
        return Number.isInteger(Number(value)) && Number(value) >= 1 ? '' : 'Enter a whole number, at least 1.';
      }
      if (field === dateInput) {
        if (!value) return field.validity.badInput ? 'Enter the full date.' : field.dataset.missing;
        return value < field.min ? 'Pick today or a later date.' : '';
      }
      if (field.required && !value) return field.dataset.missing;
      if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter an email like maria@example.com.';
      return '';
    }

    // Optional, so only a number that was typed is checked
    function phoneProblem(value) {
      if (!value) return '';
      const digits = value.replace(/\D/g, '').length;
      if (!codeSelect.value) {
        return /^\+[\d\s().-]+$/.test(value) && digits >= 8 && digits <= 15 ? '' : 'Start with + and your country code, then the number.';
      }
      if (value.startsWith('+')) return 'Leave out the country code. Pick it from the list.';
      if (!/^[\d\s().-]+$/.test(value)) return 'Use numbers only.';
      const option = codeSelect.selectedOptions[0];
      const [min, max = min] = option.dataset.digits.split(',').map(Number);
      if (digits >= min && digits <= max) return '';
      const country = option.textContent.split(' ')[0];
      return min === max ? country + ' numbers have ' + min + ' digits.' : country + ' numbers have ' + min + ' to ' + max + ' digits.';
    }

    function check(field) {
      const problem = problemWith(field);
      const id = field.id + '-error';
      let note = document.getElementById(id);
      if (problem && !note) {
        note = document.createElement('p');
        note.id = id;
        note.className = 'field-error';
        field.closest('.form-group').append(note);
        field.setAttribute('aria-describedby', id);
      }
      if (note) {
        note.textContent = problem;
        note.hidden = !problem;
      }
      field.setAttribute('aria-invalid', Boolean(problem));
      return !problem;
    }

    // Everything that follows from a value: the minus button and the phone example
    function syncControls() {
      fewerBtn.disabled = Number(guestsInput.value) <= 1;
      const example = codeSelect.selectedOptions[0].dataset.example;
      phoneInput.placeholder = example || 'Number without the code';
    }

    function setSending(sending) {
      contactForm.setAttribute('aria-busy', sending);
      details.disabled = backBtn.disabled = submitBtn.disabled = sending;
      submitBtn.classList.toggle('is-loading', sending);
      submitBtn.textContent = sending ? 'Sending…' : submitLabel;
    }

    function stepIsValid() {
      if (steps[current] === details) {
        const wrong = Array.from(details.querySelectorAll('input, textarea')).filter(function (field) { return !check(field); });
        if (wrong.length) wrong[0].focus();
        return !wrong.length;
      }
      const invalid = steps[current].querySelector('input:enabled:invalid');
      if (invalid) invalid.reportValidity();
      return !invalid;
    }

    contactForm.noValidate = true; // each step is checked as it is left
    const now = new Date();
    dateInput.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    progress.hidden = false;
    showTours();
    showStep(0);
    syncControls();

    details.addEventListener('input', function (e) {
      syncControls();
      if (e.target.getAttribute('aria-invalid') === 'true') check(e.target);
    });
    details.addEventListener('change', function (e) {
      syncControls();
      if (e.target === codeSelect) check(phoneInput);
      else check(e.target);
    });
    details.querySelectorAll('[data-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        guestsInput.value = Math.max(1, (Math.floor(Number(guestsInput.value)) || 0) + Number(btn.dataset.step));
        syncControls();
        check(guestsInput);
      });
    });

    contactForm.addEventListener('change', function (e) {
      if (e.target.type === 'radio') picked = e.target;
      if (e.target.name === 'tripType') showTours();
    });
    // Clicking the option that is already selected moves on. A newly picked one is not yet
    // in `picked` here, because click fires before change.
    contactForm.addEventListener('click', function (e) {
      if (e.target === picked && current < steps.length - 1) goTo(current + 1);
    });
    backBtn.addEventListener('click', function () { goTo(current - 1); });
    nextBtn.addEventListener('click', function () {
      if (stepIsValid()) goTo(current + 1);
    });

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!stepIsValid()) return;
      if (current < steps.length - 1) { goTo(current + 1); return; } // Enter key on an early step

      // Read the values before the fields are disabled, which would drop them
      const data = Object.fromEntries(Array.from(new FormData(contactForm), function (entry) {
        return [entry[0], entry[1].trim()];
      }));
      delete data._honey;
      if (data.whatsapp) data.whatsapp = (data.countryCode + ' ' + data.whatsapp).trim();
      delete data.countryCode;

      errorMsg.hidden = true;
      setSending(true);

      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15000)
      })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(r); })
        .then(function (reply) {
          // FormSubmit can answer 200 and still refuse the message
          if (String(reply.success) === 'false') return Promise.reject(reply);
          setSending(false);
          contactForm.reset();
          details.querySelectorAll('.field-error').forEach(function (note) { note.remove(); });
          details.querySelectorAll('[aria-invalid]').forEach(function (field) { field.removeAttribute('aria-invalid'); });
          syncControls();
          submitBtn.disabled = true;
          submitBtn.textContent = 'Sent';
          successMsg.style.display = 'block';
          setTimeout(function () {
            submitBtn.textContent = submitLabel;
            submitBtn.disabled = false;
            successMsg.style.display = 'none';
            showTours();
            showStep(0);
          }, 6000);
        })
        .catch(function (error) {
          setSending(false);
          submitBtn.textContent = 'Try again';
          let reason = 'We could not send your request.';
          if (!navigator.onLine) reason = 'You are offline. Reconnect and try again.';
          else if (error.name === 'TimeoutError') reason = 'Sending took too long. Please try again.';
          errorMsg.textContent = reason + ' You can also email audrey@thelocalrootbelize.com.';
          errorMsg.hidden = false;
        });
    });
  }

  /* ---- Journal filter buttons (visual toggle only) ---- */
  document.querySelectorAll('.filter-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
    });
  });

});
