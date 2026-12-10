// Vanilla JavaScript for the landing page:
// event handling, form validation, DOM manipulation, toasts and async JSON (fetch)
import '@fontsource-variable/figtree';

const API = '/api';
const $ = (sel) => document.querySelector(sel);

// Toast pop-ups
function showToast(message, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast rounded-lg px-4 py-3 text-sm font-semibold shadow-2xl ${type === 'success' ? 'bg-white text-black' : 'bg-[#e22134] text-white'}`;
  el.textContent = (type === 'success' ? '✔ ' : '⚠ ') + message;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// Mobile menu toggle
$('#menuBtn').addEventListener('click', (e) => {
  const links = $('#navLinks');
  const open = links.classList.toggle('hidden') === false;
  links.classList.toggle('flex', open);
  e.currentTarget.setAttribute('aria-expanded', String(open));
});

$('#year').textContent = new Date().getFullYear();

// Catalogue stats (async JSON)
async function loadStats() {
  try {
    const res = await fetch(`${API}/public/stats`);
    const { data } = await res.json();
    $('#stats').textContent = `${data.tracks} songs · ${data.genres} genres · ${data.users} listeners`;
    renderGenreFilters(data.genreList);
  } catch {
    $('#stats').textContent = 'Start the backend to see live stats.';
  }
}

// Trending tracks with genre filter
let activeGenre = '';

function renderGenreFilters(genres) {
  const box = $('#genreFilters');
  box.innerHTML = '';
  ['All', ...genres.slice(0, 6)].forEach((g) => {
    const btn = document.createElement('button');
    btn.textContent = g;
    btn.dataset.genre = g === 'All' ? '' : g;
    btn.className = 'rounded-full px-3 py-1 text-sm font-medium bg-white/10 hover:bg-white/20';
    box.appendChild(btn);
  });
  highlightFilter();
}

function highlightFilter() {
  document.querySelectorAll('#genreFilters button').forEach((b) => {
    const on = b.dataset.genre === activeGenre;
    b.classList.toggle('bg-white', on);
    b.classList.toggle('text-black', on);
  });
}

// Event delegation: one listener handles every filter button
$('#genreFilters').addEventListener('click', (e) => {
  if (e.target.tagName !== 'BUTTON') return;
  activeGenre = e.target.dataset.genre;
  highlightFilter();
  loadTrending();
});

async function loadTrending() {
  const grid = $('#trendingGrid');
  grid.innerHTML = '<p class="col-span-full text-neutral-400">Loading…</p>';
  try {
    const res = await fetch(`${API}/public/trending${activeGenre ? `?genre=${encodeURIComponent(activeGenre)}` : ''}`);
    if (!res.ok) throw new Error();
    const { data } = await res.json();
    grid.innerHTML = '';
    data.forEach((t) => {
      const card = document.createElement('article');
      card.className = 'rounded-lg bg-neutral-900 p-3 transition hover:bg-neutral-800';
      card.innerHTML = `
        <div class="aspect-square rounded-md" style="background:linear-gradient(135deg,${t.colors[0]},${t.colors[1]})"></div>
        <h3 class="mt-3 truncate font-bold"></h3>
        <p class="truncate text-sm text-neutral-400"></p>`;
      card.querySelector('h3').textContent = t.title;
      card.querySelector('p').textContent = `${t.artist} · ${t.genre}`;
      grid.appendChild(card);
    });
  } catch {
    grid.innerHTML = '<p class="col-span-full text-[#f3727f]">Could not load trending songs. Is the backend running?</p>';
  }
}

// Sign-up form validation + submission
const form = $('#signupForm');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values) {
  const errors = {};
  if (values.name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Enter a valid email address';
  if (values.password.length < 6) errors.password = 'Password must be at least 6 characters';
  if (values.confirm !== values.password || !values.confirm) errors.confirm = "Passwords don't match";
  return errors;
}

function showErrors(errors) {
  form.querySelectorAll('.error').forEach((p) => {
    const field = p.dataset.for;
    p.textContent = errors[field] || '';
    form.elements[field].classList.toggle('invalid', Boolean(errors[field]));
  });
}

const getValues = () => Object.fromEntries(new FormData(form));

// Re-validate a field as soon as the user leaves it
form.addEventListener('focusout', (e) => {
  if (e.target.matches('.field')) {
    const errors = validate(getValues());
    const p = form.querySelector(`.error[data-for="${e.target.name}"]`);
    p.textContent = errors[e.target.name] || '';
    e.target.classList.toggle('invalid', Boolean(errors[e.target.name]));
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const values = getValues();
  const errors = validate(values);
  showErrors(errors);
  if (Object.keys(errors).length) return showToast('Please fix the highlighted fields', 'error');

  const btn = $('#submitBtn');
  btn.disabled = true;
  btn.textContent = 'Creating account…';
  try {
    const res = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: values.name, email: values.email, password: values.password }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message);
    localStorage.setItem('sonora_token', json.data.token); // same key the React app uses
    showToast(json.message);
    form.reset();
    setTimeout(() => (window.location.href = '/'), 1200);
  } catch (err) {
    showToast(err.message || 'Sign up failed', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Sign up';
  }
});

loadStats();
loadTrending();
