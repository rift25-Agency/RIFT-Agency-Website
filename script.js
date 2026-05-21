// Custom cursor
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => { 
  mx = e.clientX; 
  my = e.clientY; 
});

function animateCursor() {
  cursor.style.left = mx + 'px'; 
  cursor.style.top = my + 'px';
  rx += (mx - rx) * 0.12; 
  ry += (my - ry) * 0.12;
  ring.style.left = rx + 'px'; 
  ring.style.top = ry + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

// Hover effect for cursor
const hoverElements = 'a, button, .service-card, .work-item, .stat-card, input, select, textarea';
document.querySelectorAll(hoverElements).forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
});

// Nav scroll effect
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 50);
});

// Scroll reveal
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { 
    if (e.isIntersecting) { 
      e.target.classList.add('visible'); 
      observer.unobserve(e.target); 
    } 
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

reveals.forEach(el => observer.observe(el));

// Count-up animation
function animateCount(el, target, duration) {
  let start = 0;
  const step = timestamp => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  };
  requestAnimationFrame(step);
}

const statObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const counters = e.target.querySelectorAll('.count-up');
      counters.forEach((el, i) => {
        setTimeout(() => animateCount(el, +el.dataset.target, 1800), i * 150);
      });
      statObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.3 });

const statsSection = document.getElementById('stats');
if (statsSection) statObserver.observe(statsSection);

// Smooth scroll for nav links
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if (el) { 
      e.preventDefault(); 
      el.scrollIntoView({ behavior: 'smooth', block: 'start' }); 
    }
  });
});

// --- Local Database Helper (Mimics Firestore for Local Testing) ---
class LocalDB {
  static async addDoc(collectionName, data) {
    const collection = JSON.parse(localStorage.getItem(collectionName) || '[]');
    const newDoc = { 
      id: Math.random().toString(36).substr(2, 9), 
      ...data, 
      timestamp: new Date().toISOString() 
    };
    collection.push(newDoc);
    localStorage.setItem(collectionName, JSON.stringify(collection));
    console.log(`[LocalDB] Saved to ${collectionName}:`, newDoc);
    return newDoc;
  }

  static async getDocs(collectionName) {
    return JSON.parse(localStorage.getItem(collectionName) || '[]');
  }
}

// Analytics Tracker
(async () => {
  await LocalDB.addDoc('analytics', {
    page: window.location.pathname,
    referrer: document.referrer,
    screen: `${screen.width}x${screen.height}`
  });
})();

// Form Submission Logic
window.submitContactForm = async function() {
  const name = document.getElementById('cf-name').value.trim();
  const email = document.getElementById('cf-email').value.trim();
  const company = document.getElementById('cf-company').value.trim();
  const service = document.getElementById('cf-service').value;
  const message = document.getElementById('cf-message').value.trim();
  const errEl = document.getElementById('form-error');
  const spinner = document.getElementById('cf-spinner');
  const btnText = document.getElementById('cf-btn-text');
  const btn = document.getElementById('cf-submit');

  errEl.style.display = 'none';

  if (!name) return showErr('Please enter your full name.');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showErr('Please enter a valid email.');
  if (!message) return showErr('Please write a message.');

  btn.disabled = true;
  btnText.textContent = 'Sending...';
  spinner.style.display = 'inline-block';

  try {
    await LocalDB.addDoc('contact_submissions', { name, email, company, service, message });
    
    setTimeout(() => {
      document.getElementById('contact-form').style.display = 'none';
      document.getElementById('form-success').style.display = 'block';
    }, 800);
  } catch (e) {
    showErr('Something went wrong. Please try again.');
    btn.disabled = false;
    btnText.textContent = 'Send Message';
    spinner.style.display = 'none';
  }

  function showErr(msg) {
    errEl.textContent = msg;
    errEl.style.display = 'block';
  }
};

window.submitNewsletter = async function() {
  const emailEl = document.getElementById('nl-email');
  const msgEl = document.getElementById('nl-msg');
  const btn = document.getElementById('nl-btn');
  const email = emailEl.value.trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    msgEl.textContent = 'Invalid email';
    msgEl.style.color = '#ff6b6b';
    msgEl.style.display = 'block';
    return;
  }

  btn.textContent = '...';
  btn.disabled = true;

  try {
    await LocalDB.addDoc('newsletter_subscribers', { email });
    
    setTimeout(() => {
      emailEl.value = '';
      msgEl.textContent = '✓ Welcome to Rift!';
      msgEl.style.color = 'var(--coral)';
      msgEl.style.display = 'block';
      btn.textContent = 'Done ✓';
    }, 600);
  } catch (e) {
    btn.disabled = false;
    btn.textContent = 'Subscribe';
  }
};

// --- Cookie Consent Logic ---
const cookieBanner = document.getElementById('cookie-banner');

function showCookieBanner() {
  if (!localStorage.getItem('rift_cookie_consent')) {
    setTimeout(() => {
      cookieBanner.classList.add('show');
    }, 2000);
  }
}

window.acceptCookies = function() {
  localStorage.setItem('rift_cookie_consent', 'accepted');
  cookieBanner.classList.remove('show');
};

window.hideCookieBanner = function() {
  localStorage.setItem('rift_cookie_consent', 'declined');
  cookieBanner.classList.remove('show');
};

window.openCookieSettings = function() {
  cookieBanner.classList.add('show');
};

// Initialize cookie banner
showCookieBanner();

// Add cookie banner elements to cursor hover list
const newHoverEls = '.btn-cookie-primary, .btn-cookie-ghost';
document.querySelectorAll(newHoverEls).forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
});
