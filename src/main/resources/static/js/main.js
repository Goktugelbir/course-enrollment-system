import { initRouter } from './router.js';

const container = document.getElementById('app');
const navLinks = Array.from(document.querySelectorAll('.tab-btn'));

initRouter(container, navLinks);

const THEME_KEY = 'academix-theme';
const themeToggle = document.getElementById('theme-toggle');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeToggle.textContent = theme === 'dark' ? '☀' : '☾';
}

applyTheme(localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light');

themeToggle.addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const next = isDark ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem(THEME_KEY, next);
});
