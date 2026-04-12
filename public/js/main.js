/* LoanFlow – Landing Page JS */
'use strict';

// ── Navbar scroll shadow ─────────────────────────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 10);
});

// ── Mobile hamburger ─────────────────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', navLinks.classList.contains('open'));
});
// Close menu when a link is clicked
navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// ── Hero progress bar animation on load ─────────────────────────────────
window.addEventListener('load', () => {
  const heroProgress = document.querySelector('.hero-progress');
  if (heroProgress) {
    setTimeout(() => {
      heroProgress.style.width = '62%';
    }, 600);
  }
});

// ── Counter animation ────────────────────────────────────────────────────
function animateCount(el) {
  const target   = parseInt(el.dataset.target, 10);
  const prefix   = el.dataset.prefix  || '';
  const suffix   = el.dataset.suffix  || '';
  const duration = 1800;
  const step     = 16;
  const increment = target / (duration / step);
  let current = 0;

  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = prefix + Math.floor(current).toLocaleString('en-IN') + suffix;
  }, step);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.stat-num').forEach(animateCount);
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

document.querySelectorAll('.stats-grid').forEach((el) => statsObserver.observe(el));

// ── EMI Calculator ───────────────────────────────────────────────────────
function calcEMI(principal, annualRate, months) {
  if (annualRate === 0) return principal / months;
  const r = annualRate / 12 / 100;
  return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
}

function formatINR(n) {
  if (n >= 10000000) return '₹' + (n / 10000000).toFixed(1) + 'Cr';
  if (n >= 100000)   return '₹' + (n / 100000).toFixed(1) + 'L';
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

function updateCalcDonut(principal, interest) {
  const donut = document.getElementById('calcDonut');
  if (!donut) return;
  const total = principal + interest;
  if (total <= 0) return;
  const principalPct = Math.round((principal / total) * 100);
  const interestPct  = 100 - principalPct;
  donut.style.background =
    `conic-gradient(var(--primary) 0% ${principalPct}%, var(--accent) ${principalPct}% 100%)`;
  // Update legend labels with percentages
  const legP = donut.closest('.calc-donut-wrap') &&
               donut.closest('.calc-donut-wrap').querySelector('.legend-principal');
  const legI = donut.closest('.calc-donut-wrap') &&
               donut.closest('.calc-donut-wrap').querySelector('.legend-interest');
  if (legP) legP.textContent = `Principal ${principalPct}%`;
  if (legI) legI.textContent = `Interest ${interestPct}%`;
}

function updateCalc() {
  const amt    = parseInt(document.getElementById('loanAmt').value, 10);
  const rate   = parseFloat(document.getElementById('loanRate').value);
  const tenure = parseInt(document.getElementById('loanTenure').value, 10);

  document.getElementById('amtDisplay').textContent    = formatINR(amt);
  document.getElementById('rateDisplay').textContent   = rate + '%';
  document.getElementById('tenureDisplay').textContent = tenure + ' months';

  const emi      = calcEMI(amt, rate, tenure);
  const total    = emi * tenure;
  const interest = total - amt;

  document.getElementById('emiResult').textContent      = formatINR(emi);
  document.getElementById('interestResult').textContent = formatINR(interest);
  document.getElementById('totalResult').textContent    = formatINR(total);

  updateCalcDonut(amt, interest);
}

['loanAmt', 'loanRate', 'loanTenure'].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', updateCalc);
});
updateCalc(); // initial render

// ── Application Form validation ──────────────────────────────────────────
const applyForm = document.getElementById('applyForm');
if (applyForm) {
  applyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    const fields = [
      { id: 'name',     errId: 'nameErr',     label: 'Full name',    pattern: /^[A-Za-z\s]{2,}$/ },
      { id: 'phone',    errId: 'phoneErr',    label: 'Phone number', pattern: /^[+\d\s-]{8,15}$/ },
      { id: 'email',    errId: 'emailErr',    label: 'Email',        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
      { id: 'loanType', errId: 'loanTypeErr', label: 'Loan type',    pattern: /^.+$/ },
    ];

    fields.forEach(({ id, errId, label, pattern }) => {
      const input = document.getElementById(id);
      const err   = document.getElementById(errId);
      if (!pattern.test((input.value || '').trim())) {
        err.textContent = `${label} is required and must be valid.`;
        input.style.borderColor = '#f87171';
        valid = false;
      } else {
        err.textContent = '';
        input.style.borderColor = '';
      }
    });

    if (valid) {
      const btn = applyForm.querySelector('button[type=submit]');
      btn.disabled = true;
      btn.textContent = 'Submitting…';

      // Simulate API call
      setTimeout(() => {
        applyForm.reset();
        document.getElementById('formSuccess').classList.add('show');
        btn.disabled = false;
        btn.textContent = 'Submit Application →';
      }, 1200);
    }
  });
}

// ── Smooth active-nav highlight on scroll ────────────────────────────────
const sections   = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navAnchors.forEach((a) => {
        a.style.color = a.getAttribute('href') === '#' + entry.target.id
          ? 'var(--primary)' : '';
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach((s) => navObserver.observe(s));
