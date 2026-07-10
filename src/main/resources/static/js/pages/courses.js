import { courseApi } from '../api/courses.js';
import { teacherApi } from '../api/teachers.js';
import { renderTable } from '../components/table.js';
import { openFormModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';

export async function renderCoursesPage(container) {
  container.innerHTML = '';

  const header = document.createElement('div');
  header.className = 'page-header';

  const title = document.createElement('h2');
  title.textContent = 'Dersler';

  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'search-input';
  searchInput.placeholder = 'Ders ara...';

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'btn btn--primary';
  addBtn.textContent = '+ Ders Ekle';

  header.append(title, searchInput, addBtn);
  container.appendChild(header);

  const tableWrap = document.createElement('div');
  tableWrap.className = 'table-wrap';
  container.appendChild(tableWrap);

  async function load(ad) {
    tableWrap.innerHTML = '<p class="loading">Yükleniyor...</p>';
    try {
      const courses = ad ? await courseApi.search(ad) : await courseApi.list();
      tableWrap.innerHTML = '';
      tableWrap.appendChild(renderTable({
        columns: [
          { key: 'ad', label: 'Ders Adı' },
          { key: 'kod', label: 'Kod', muted: true },
          { key: 'kredi', label: 'Kredi', muted: true },
          { key: 'teacher', label: 'Öğretmen', render: (row) => row.teacher ? `${row.teacher.ad} ${row.teacher.soyad}` : '—' },
        ],
        rows: courses,
        emptyText: 'Kayıtlı ders bulunamadı.',
        actions: [
          { label: 'Düzenle', className: 'btn--link edit', onClick: editCourse },
          { label: 'Sil', className: 'btn--link delete', onClick: removeCourse },
        ],
      }));
    } catch (err) {
      tableWrap.innerHTML = '';
      showToast(err.message, 'error');
    }
  }

  async function courseFields() {
    const teachers = await teacherApi.list();
    return [
      { name: 'ad', label: 'Ders Adı', required: true },
      { name: 'kod', label: 'Kod', required: true },
      { name: 'kredi', label: 'Kredi', type: 'number', required: true },
      {
        name: 'teacherId',
        label: 'Öğretmen',
        type: 'select',
        required: true,
        options: [{ value: '', label: 'Öğretmen seçin' }, ...teachers.map((t) => ({ value: t.id, label: `${t.ad} ${t.soyad}` }))],
      },
    ];
  }

  function toPayload(data) {
    return { ad: data.ad, kod: data.kod, kredi: data.kredi, teacher: { id: Number(data.teacherId) } };
  }

  addBtn.addEventListener('click', async () => {
    const fields = await courseFields();
    openFormModal({
      title: 'Ekle: Ders',
      fields,
      onSubmit: async (data) => {
        await courseApi.create(toPayload(data));
        showToast('Ders eklendi.', 'success');
        load(searchInput.value);
      },
    });
  });

  async function editCourse(row) {
    const fields = await courseFields();
    openFormModal({
      title: 'Düzenle: Ders',
      fields,
      initialData: { ad: row.ad, kod: row.kod, kredi: row.kredi, teacherId: row.teacher?.id },
      onSubmit: async (data) => {
        await courseApi.update(row.id, toPayload(data));
        showToast('Ders güncellendi.', 'success');
        load(searchInput.value);
      },
    });
  }

  async function removeCourse(row) {
    if (!confirm(`${row.ad} silinsin mi?`)) return;
    try {
      await courseApi.remove(row.id);
      showToast('Ders silindi.', 'success');
      load(searchInput.value);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  let debounceTimer;
  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => load(searchInput.value), 300);
  });

  load();
}
