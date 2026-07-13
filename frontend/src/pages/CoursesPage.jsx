import { useEffect, useState } from 'react';
import { courseApi } from '../api/courses.js';
import { teacherApi } from '../api/teachers.js';
import { Table } from '../components/Table.jsx';
import { FormModal } from '../components/FormModal.jsx';
import { useToast } from '../components/ToastContext.jsx';

export function CoursesPage() {
  const [search, setSearch] = useState('');
  const [courses, setCourses] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [modal, setModal] = useState(null);
  const showToast = useToast();

  async function load(term) {
    setCourses(null);
    try {
      const data = term ? await courseApi.search(term) : await courseApi.list();
      setCourses(data);
    } catch (err) {
      setCourses([]);
      showToast(err.message, 'error');
    }
  }

  useEffect(() => {
    teacherApi.list().then(setTeachers).catch((err) => showToast(err.message, 'error'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => load(search), search ? 300 : 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  function courseFields() {
    return [
      { name: 'ad', label: 'Ders Adı', required: true },
      { name: 'kod', label: 'Kod', required: true },
      { name: 'kredi', label: 'Kredi', type: 'number', required: true },
      { name: 'kontenjan', label: 'Kontenjan (boş = sınırsız)', type: 'number' },
      {
        name: 'teacherId',
        label: 'Öğretmen',
        type: 'select',
        required: true,
        options: [
          { value: '', label: 'Öğretmen seçin' },
          ...teachers.map((t) => ({ value: t.id, label: `${t.ad} ${t.soyad}` })),
        ],
      },
    ];
  }

  function toPayload(data) {
    return {
      ad: data.ad,
      kod: data.kod,
      kredi: data.kredi,
      kontenjan: data.kontenjan ? Number(data.kontenjan) : null,
      teacher: { id: Number(data.teacherId) },
    };
  }

  async function removeCourse(row) {
    if (!confirm(`${row.ad} silinsin mi?`)) return;
    try {
      await courseApi.remove(row.id);
      showToast('Ders silindi.', 'success');
      load(search);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <>
      <div className="page-header">
        <h2>Dersler</h2>
        <input
          type="search"
          className="search-input"
          placeholder="Ders ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="button" className="btn btn--primary" onClick={() => setModal({ type: 'add' })}>
          + Ders Ekle
        </button>
      </div>

      <div className="table-wrap">
        {courses === null ? (
          <p className="loading">Yükleniyor...</p>
        ) : (
          <Table
            columns={[
              { key: 'ad', label: 'Ders Adı' },
              { key: 'kod', label: 'Kod', muted: true },
              { key: 'kredi', label: 'Kredi', muted: true },
              { key: 'kontenjan', label: 'Kontenjan', muted: true, render: (row) => row.kontenjan ?? 'Sınırsız' },
              { key: 'teacher', label: 'Öğretmen', render: (row) => (row.teacher ? `${row.teacher.ad} ${row.teacher.soyad}` : '—') },
            ]}
            rows={courses}
            emptyText="Kayıtlı ders bulunamadı."
            actions={[
              { label: 'Düzenle', className: 'btn--link edit', onClick: (row) => setModal({ type: 'edit', row }) },
              { label: 'Sil', className: 'btn--link delete', onClick: removeCourse },
            ]}
          />
        )}
      </div>

      {modal?.type === 'add' && (
        <FormModal
          title="Ekle: Ders"
          fields={courseFields()}
          onSubmit={async (data) => {
            await courseApi.create(toPayload(data));
            showToast('Ders eklendi.', 'success');
            load(search);
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'edit' && (
        <FormModal
          title="Düzenle: Ders"
          fields={courseFields()}
          initialData={{
            ad: modal.row.ad,
            kod: modal.row.kod,
            kredi: modal.row.kredi,
            kontenjan: modal.row.kontenjan,
            teacherId: modal.row.teacher?.id,
          }}
          onSubmit={async (data) => {
            await courseApi.update(modal.row.id, toPayload(data));
            showToast('Ders güncellendi.', 'success');
            load(search);
          }}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
}
