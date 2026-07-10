import { renderStudentsPage } from './pages/students.js';
import { renderTeachersPage } from './pages/teachers.js';
import { renderCoursesPage } from './pages/courses.js';
import { renderEnrollmentsPage } from './pages/enrollments.js';

const routes = {
  ogrenciler: renderStudentsPage,
  ogretmenler: renderTeachersPage,
  dersler: renderCoursesPage,
  kayitlar: renderEnrollmentsPage,
};

export function initRouter(container, navLinks) {
  function resolve() {
    const hash = location.hash.replace('#', '') || 'ogrenciler';
    const page = routes[hash] || routes.ogrenciler;
    navLinks.forEach((link) => link.classList.toggle('active', link.dataset.route === hash));
    page(container);
  }

  window.addEventListener('hashchange', resolve);
  resolve();
}
