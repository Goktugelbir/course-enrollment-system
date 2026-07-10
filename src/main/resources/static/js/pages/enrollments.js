import { enrollmentApi } from '../api/enrollments.js';
import { studentApi } from '../api/students.js';
import { courseApi } from '../api/courses.js';
import { renderTable } from '../components/table.js';
import { showToast } from '../components/toast.js';

export async function renderEnrollmentsPage(container) {
  container.innerHTML = '';

  const header = document.createElement('div');
  header.className = 'page-header';
  const title = document.createElement('h2');
  title.textContent = 'Kayıtlar';
  header.appendChild(title);
  container.appendChild(header);

  const formCard = document.createElement('div');
  formCard.className = 'form-card';

  const formTitle = document.createElement('div');
  formTitle.className = 'form-card__title';
  formTitle.textContent = 'Derse Kayıt Oluştur';

  const selectForm = document.createElement('form');
  selectForm.className = 'inline-form';

  const studentField = document.createElement('div');
  studentField.className = 'field';
  const studentLabel = document.createElement('label');
  studentLabel.textContent = 'Öğrenci';
  const studentSelect = document.createElement('select');
  studentField.append(studentLabel, studentSelect);

  const courseField = document.createElement('div');
  courseField.className = 'field';
  const courseLabel = document.createElement('label');
  courseLabel.textContent = 'Ders';
  const courseSelect = document.createElement('select');
  courseField.append(courseLabel, courseSelect);

  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.className = 'btn btn--primary';
  submitBtn.textContent = 'Derse Kaydet';

  selectForm.append(studentField, courseField, submitBtn);
  formCard.append(formTitle, selectForm);
  container.appendChild(formCard);

  const tableWrap = document.createElement('div');
  tableWrap.className = 'table-wrap';
  container.appendChild(tableWrap);

  async function loadOptions() {
    const [students, courses] = await Promise.all([studentApi.list(), courseApi.list()]);
    studentSelect.innerHTML = '<option value="">Öğrenci seçin</option>' +
      students.map((s) => `<option value="${s.id}">${s.ad} ${s.soyad}</option>`).join('');
    courseSelect.innerHTML = '<option value="">Ders seçin</option>' +
      courses.map((c) => `<option value="${c.id}">${c.ad} (${c.kod})</option>`).join('');
  }

  async function loadEnrollments() {
    tableWrap.innerHTML = '<p class="loading">Yükleniyor...</p>';
    try {
      const enrollments = await enrollmentApi.list();
      tableWrap.innerHTML = '';
      tableWrap.appendChild(renderTable({
        columns: [
          { key: 'student', label: 'Öğrenci', render: (r) => `${r.student.ad} ${r.student.soyad}` },
          { key: 'course', label: 'Ders', render: (r) => `${r.course.ad} (${r.course.kod})` },
          {
            key: 'onaylandi',
            label: 'Durum',
            render: (r) => {
              const badge = document.createElement('span');
              badge.className = `badge ${r.onaylandi ? 'badge--success' : 'badge--pending'}`;
              badge.textContent = r.onaylandi ? 'Onaylı' : 'Bekliyor';
              return badge;
            },
          },
        ],
        rows: enrollments,
        emptyText: 'Henüz kayıt yok.',
        actions: [
          {
            label: 'Onayla',
            className: 'btn--approve',
            show: (row) => !row.onaylandi,
            onClick: async (row) => {
              try {
                await enrollmentApi.approve(row.id);
                showToast('Kayıt onaylandı.', 'success');
                loadEnrollments();
              } catch (err) {
                showToast(err.message, 'error');
              }
            },
          },
        ],
      }));
    } catch (err) {
      tableWrap.innerHTML = '';
      showToast(err.message, 'error');
    }
  }

  selectForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!studentSelect.value || !courseSelect.value) {
      showToast('Öğrenci ve ders seçin.', 'error');
      return;
    }
    try {
      await enrollmentApi.select(studentSelect.value, courseSelect.value);
      showToast('Öğrenci derse kaydedildi.', 'success');
      studentSelect.value = '';
      courseSelect.value = '';
      loadEnrollments();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  await loadOptions();
  await loadEnrollments();
}
