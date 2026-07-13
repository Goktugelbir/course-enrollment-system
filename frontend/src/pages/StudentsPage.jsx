import { useEffect, useState } from 'react';
import { studentApi } from '../api/students.js';
import { enrollmentApi } from '../api/enrollments.js';
import { Table } from '../components/Table.jsx';
import { FormModal } from '../components/FormModal.jsx';
import { DetailModal } from '../components/DetailModal.jsx';
import { useToast } from '../components/ToastContext.jsx';

const FIELDS = [
  { name: 'ad', label: 'Ad', required: true },
  { name: 'soyad', label: 'Soyad', required: true },
  { name: 'email', label: 'E-posta', type: 'email' },
  { name: 'telefon', label: 'Telefon' },
];

export function StudentsPage() {
  const [search, setSearch] = useState('');
  const [students, setStudents] = useState(null);
  const [modal, setModal] = useState(null);
  const showToast = useToast();

  async function load(term) {
    setStudents(null);
    try {
      const data = term ? await studentApi.search(term) : await studentApi.list();
      setStudents(data);
    } catch (err) {
      setStudents([]);
      showToast(err.message, 'error');
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => load(search), search ? 300 : 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function removeStudent(row) {
    if (!confirm(`${row.ad} ${row.soyad} silinsin mi?`)) return;
    try {
      await studentApi.remove(row.id);
      showToast('Öğrenci silindi.', 'success');
      load(search);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <>
      <div className="page-header">
        <h2>Öğrenciler</h2>
        <input
          type="search"
          className="search-input"
          placeholder="Öğrenci ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="button" className="btn btn--primary" onClick={() => setModal({ type: 'add' })}>
          + Öğrenci Ekle
        </button>
      </div>

      <div className="table-wrap">
        {students === null ? (
          <p className="loading">Yükleniyor...</p>
        ) : (
          <Table
            columns={[
              { key: 'ad', label: 'Ad' },
              { key: 'soyad', label: 'Soyad' },
              { key: 'email', label: 'E-posta', muted: true },
              { key: 'telefon', label: 'Telefon', muted: true },
            ]}
            rows={students}
            emptyText="Kayıtlı öğrenci bulunamadı."
            actions={[
              { label: 'Detay', className: 'btn--link edit', onClick: (row) => setModal({ type: 'detail', row }) },
              { label: 'Düzenle', className: 'btn--link edit-success', onClick: (row) => setModal({ type: 'edit', row }) },
              { label: 'Sil', className: 'btn--link delete', onClick: removeStudent },
            ]}
          />
        )}
      </div>

      {modal?.type === 'add' && (
        <FormModal
          title="Ekle: Öğrenci"
          fields={FIELDS}
          onSubmit={async (data) => {
            await studentApi.create(data);
            showToast('Öğrenci eklendi.', 'success');
            load(search);
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'edit' && (
        <FormModal
          title="Düzenle: Öğrenci"
          fields={FIELDS}
          initialData={modal.row}
          onSubmit={async (data) => {
            await studentApi.update(modal.row.id, data);
            showToast('Öğrenci güncellendi.', 'success');
            load(search);
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'detail' && (
        <DetailModal
          title={`${modal.row.ad} ${modal.row.soyad} — Aldığı Dersler`}
          loadItems={() => enrollmentApi.coursesByStudent(modal.row.id)}
          emptyText="Bu öğrenci henüz bir derse kayıtlı değil."
          renderItem={(course) => (
            <div>
              <strong>{course.ad}</strong>
              <br />
              <span>{course.kod} · {course.kredi} kredi</span>
            </div>
          )}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
}
