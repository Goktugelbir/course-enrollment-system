import { useEffect, useState } from 'react';
import { teacherApi } from '../api/teachers.js';
import { enrollmentApi } from '../api/enrollments.js';
import { Table } from '../components/Table.jsx';
import { FormModal } from '../components/FormModal.jsx';
import { DetailModal } from '../components/DetailModal.jsx';
import { useToast } from '../components/ToastContext.jsx';

const FIELDS = [
  { name: 'ad', label: 'Ad', required: true },
  { name: 'soyad', label: 'Soyad', required: true },
  { name: 'email', label: 'E-posta', type: 'email' },
  { name: 'bolum', label: 'Bölüm' },
];

export function TeachersPage() {
  const [search, setSearch] = useState('');
  const [teachers, setTeachers] = useState(null);
  const [modal, setModal] = useState(null);
  const showToast = useToast();

  async function load(term) {
    setTeachers(null);
    try {
      const data = term ? await teacherApi.search(term) : await teacherApi.list();
      setTeachers(data);
    } catch (err) {
      setTeachers([]);
      showToast(err.message, 'error');
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => load(search), search ? 300 : 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function removeTeacher(row) {
    if (!confirm(`${row.ad} ${row.soyad} silinsin mi?`)) return;
    try {
      await teacherApi.remove(row.id);
      showToast('Öğretmen silindi.', 'success');
      load(search);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <>
      <div className="page-header">
        <h2>Öğretmenler</h2>
        <input
          type="search"
          className="search-input"
          placeholder="Öğretmen ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="button" className="btn btn--primary" onClick={() => setModal({ type: 'add' })}>
          + Öğretmen Ekle
        </button>
      </div>

      <div className="table-wrap">
        {teachers === null ? (
          <p className="loading">Yükleniyor...</p>
        ) : (
          <Table
            columns={[
              { key: 'ad', label: 'Ad' },
              { key: 'soyad', label: 'Soyad' },
              { key: 'email', label: 'E-posta', muted: true },
              { key: 'bolum', label: 'Bölüm', muted: true },
            ]}
            rows={teachers}
            emptyText="Kayıtlı öğretmen bulunamadı."
            actions={[
              { label: 'Detay', className: 'btn--link edit', onClick: (row) => setModal({ type: 'detail', row }) },
              { label: 'Düzenle', className: 'btn--link edit', onClick: (row) => setModal({ type: 'edit', row }) },
              { label: 'Sil', className: 'btn--link delete', onClick: removeTeacher },
            ]}
          />
        )}
      </div>

      {modal?.type === 'add' && (
        <FormModal
          title="Ekle: Öğretmen"
          fields={FIELDS}
          onSubmit={async (data) => {
            await teacherApi.create(data);
            showToast('Öğretmen eklendi.', 'success');
            load(search);
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'edit' && (
        <FormModal
          title="Düzenle: Öğretmen"
          fields={FIELDS}
          initialData={modal.row}
          onSubmit={async (data) => {
            await teacherApi.update(modal.row.id, data);
            showToast('Öğretmen güncellendi.', 'success');
            load(search);
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'detail' && (
        <DetailModal
          title={`${modal.row.ad} ${modal.row.soyad} — Öğrencileri`}
          loadItems={() => enrollmentApi.studentsByTeacher(modal.row.id)}
          emptyText="Bu öğretmenin dersine kayıtlı öğrenci yok."
          renderItem={(student) => (
            <div>
              <strong>{student.ad} {student.soyad}</strong>
              <br />
              <span>{student.email ?? ''}</span>
            </div>
          )}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
}
