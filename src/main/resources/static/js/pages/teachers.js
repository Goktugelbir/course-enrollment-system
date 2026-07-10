import { teacherApi } from '../api/teachers.js';
import { enrollmentApi } from '../api/enrollments.js';
import { renderTable } from '../components/table.js';
import { openFormModal, openDetailModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';

const FIELDS = [
  { name: 'ad', label: 'Ad', required: true },
  { name: 'soyad', label: 'Soyad', required: true },
  { name: 'email', label: 'E-posta', type: 'email' },
  { name: 'bolum', label: 'Bölüm' },
];

export async function renderTeachersPage(container) {
  container.innerHTML = '';

  const header = document.createElement('div');
  header.className = 'page-header';

  const title = document.createElement('h2');
  title.textContent = 'Öğretmenler';

  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'search-input';
  searchInput.placeholder = 'Öğretmen ara...';

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'btn btn--primary';
  addBtn.textContent = '+ Öğretmen Ekle';

  header.append(title, searchInput, addBtn);
  container.appendChild(header);

  const tableWrap = document.createElement('div');
  tableWrap.className = 'table-wrap';
  container.appendChild(tableWrap);

  async function load(ad) {
    tableWrap.innerHTML = '<p class="loading">Yükleniyor...</p>';
    try {
      const teachers = ad ? await teacherApi.search(ad) : await teacherApi.list();
      tableWrap.innerHTML = '';
      tableWrap.appendChild(renderTable({
        columns: [
          { key: 'ad', label: 'Ad' },
          { key: 'soyad', label: 'Soyad' },
          { key: 'email', label: 'E-posta', muted: true },
          { key: 'bolum', label: 'Bölüm', muted: true },
        ],
        rows: teachers,
        emptyText: 'Kayıtlı öğretmen bulunamadı.',
        actions: [
          { label: 'Detay', className: 'btn--link edit', onClick: showTeacherStudents },
          { label: 'Düzenle', className: 'btn--link edit', onClick: editTeacher },
          { label: 'Sil', className: 'btn--link delete', onClick: removeTeacher },
        ],
      }));
    } catch (err) {
      tableWrap.innerHTML = '';
      showToast(err.message, 'error');
    }
  }

  function showTeacherStudents(row) {
    openDetailModal({
      title: `${row.ad} ${row.soyad} — Öğrencileri`,
      loadItems: () => enrollmentApi.studentsByTeacher(row.id),
      emptyText: 'Bu öğretmenin dersine kayıtlı öğrenci yok.',
      renderItem: (student) => {
        const wrap = document.createElement('div');
        const name = document.createElement('strong');
        name.textContent = `${student.ad} ${student.soyad}`;
        const meta = document.createElement('span');
        meta.textContent = student.email ?? '';
        wrap.append(name, document.createElement('br'), meta);
        return wrap;
      },
    });
  }

  function editTeacher(row) {
    openFormModal({
      title: 'Düzenle: Öğretmen',
      fields: FIELDS,
      initialData: row,
      onSubmit: async (data) => {
        await teacherApi.update(row.id, data);
        showToast('Öğretmen güncellendi.', 'success');
        load(searchInput.value);
      },
    });
  }

  async function removeTeacher(row) {
    if (!confirm(`${row.ad} ${row.soyad} silinsin mi?`)) return;
    try {
      await teacherApi.remove(row.id);
      showToast('Öğretmen silindi.', 'success');
      load(searchInput.value);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  addBtn.addEventListener('click', () => {
    openFormModal({
      title: 'Ekle: Öğretmen',
      fields: FIELDS,
      onSubmit: async (data) => {
        await teacherApi.create(data);
        showToast('Öğretmen eklendi.', 'success');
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
