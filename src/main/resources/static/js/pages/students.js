import { studentApi } from '../api/students.js';
import { enrollmentApi } from '../api/enrollments.js';
import { renderTable } from '../components/table.js';
import { openFormModal, openDetailModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';

const FIELDS = [
  { name: 'ad', label: 'Ad', required: true },
  { name: 'soyad', label: 'Soyad', required: true },
  { name: 'email', label: 'E-posta', type: 'email' },
  { name: 'telefon', label: 'Telefon' },
];

export async function renderStudentsPage(container) {
  container.innerHTML = '';

  const header = document.createElement('div');
  header.className = 'page-header';

  const title = document.createElement('h2');
  title.textContent = 'Öğrenciler';

  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'search-input';
  searchInput.placeholder = 'Öğrenci ara...';

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'btn btn--primary';
  addBtn.textContent = '+ Öğrenci Ekle';

  header.append(title, searchInput, addBtn);
  container.appendChild(header);

  const tableWrap = document.createElement('div');
  tableWrap.className = 'table-wrap';
  container.appendChild(tableWrap);

  async function load(ad) {
    tableWrap.innerHTML = '<p class="loading">Yükleniyor...</p>';
    try {
      const students = ad ? await studentApi.search(ad) : await studentApi.list();
      tableWrap.innerHTML = '';
      tableWrap.appendChild(renderTable({
        columns: [
          { key: 'ad', label: 'Ad' },
          { key: 'soyad', label: 'Soyad' },
          { key: 'email', label: 'E-posta', muted: true },
          { key: 'telefon', label: 'Telefon', muted: true },
        ],
        rows: students,
        emptyText: 'Kayıtlı öğrenci bulunamadı.',
        actions: [
          { label: 'Detay', className: 'btn--link edit', onClick: showStudentCourses },
          { label: 'Düzenle', className: 'btn--link edit', onClick: editStudent },
          { label: 'Sil', className: 'btn--link delete', onClick: removeStudent },
        ],
      }));
    } catch (err) {
      tableWrap.innerHTML = '';
      showToast(err.message, 'error');
    }
  }

  function showStudentCourses(row) {
    openDetailModal({
      title: `${row.ad} ${row.soyad} — Aldığı Dersler`,
      loadItems: () => enrollmentApi.coursesByStudent(row.id),
      emptyText: 'Bu öğrenci henüz bir derse kayıtlı değil.',
      renderItem: (course) => {
        const wrap = document.createElement('div');
        const name = document.createElement('strong');
        name.textContent = course.ad;
        const meta = document.createElement('span');
        meta.textContent = `${course.kod} · ${course.kredi} kredi`;
        wrap.append(name, document.createElement('br'), meta);
        return wrap;
      },
    });
  }

  function editStudent(row) {
    openFormModal({
      title: 'Düzenle: Öğrenci',
      fields: FIELDS,
      initialData: row,
      onSubmit: async (data) => {
        await studentApi.update(row.id, data);
        showToast('Öğrenci güncellendi.', 'success');
        load(searchInput.value);
      },
    });
  }

  async function removeStudent(row) {
    if (!confirm(`${row.ad} ${row.soyad} silinsin mi?`)) return;
    try {
      await studentApi.remove(row.id);
      showToast('Öğrenci silindi.', 'success');
      load(searchInput.value);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  addBtn.addEventListener('click', () => {
    openFormModal({
      title: 'Ekle: Öğrenci',
      fields: FIELDS,
      onSubmit: async (data) => {
        await studentApi.create(data);
        showToast('Öğrenci eklendi.', 'success');
        load(searchInput.value);
      },
    });
  });

  let debounceTimer;
  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => load(searchInput.value), 300);
  });

  load();
}
