import { useEffect, useState } from 'react';
import { enrollmentApi } from '../api/enrollments.js';
import { studentApi } from '../api/students.js';
import { courseApi } from '../api/courses.js';
import { Table } from '../components/Table.jsx';
import { useToast } from '../components/ToastContext.jsx';

export function EnrollmentsPage() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [enrollments, setEnrollments] = useState(null);
  const showToast = useToast();

  async function loadEnrollments() {
    setEnrollments(null);
    try {
      const data = await enrollmentApi.list();
      setEnrollments(data);
    } catch (err) {
      setEnrollments([]);
      showToast(err.message, 'error');
    }
  }

  useEffect(() => {
    Promise.all([studentApi.list(), courseApi.list()])
      .then(([s, c]) => {
        setStudents(s);
        setCourses(c);
      })
      .catch((err) => showToast(err.message, 'error'));
    loadEnrollments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedStudent || !selectedCourse) {
      showToast('Öğrenci ve ders seçin.', 'error');
      return;
    }
    try {
      await enrollmentApi.select(selectedStudent, selectedCourse);
      showToast('Öğrenci derse kaydedildi.', 'success');
      setSelectedStudent('');
      setSelectedCourse('');
      loadEnrollments();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function approve(row) {
    try {
      await enrollmentApi.approve(row.id);
      showToast('Kayıt onaylandı.', 'success');
      loadEnrollments();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function reject(row) {
    try {
      await enrollmentApi.reject(row.id);
      showToast('Kayıt reddedildi.', 'success');
      loadEnrollments();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <>
      <div className="page-header">
        <h2>Kayıtlar</h2>
      </div>

      <div className="form-card">
        <div className="form-card__title">Derse Kayıt Oluştur</div>
        <form className="inline-form" onSubmit={handleSubmit}>
          <div className="field">
            <label>Öğrenci</label>
            <select value={selectedStudent} onChange={(e) => setSelectedStudent(e.target.value)}>
              <option value="">Öğrenci seçin</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.ad} {s.soyad}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Ders</label>
            <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)}>
              <option value="">Ders seçin</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.ad} ({c.kod})</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn--primary">Derse Kaydet</button>
        </form>
      </div>

      <div className="table-wrap">
        {enrollments === null ? (
          <p className="loading">Yükleniyor...</p>
        ) : (
          <Table
            columns={[
              { key: 'student', label: 'Öğrenci', render: (r) => `${r.student.ad} ${r.student.soyad}` },
              { key: 'course', label: 'Ders', render: (r) => `${r.course.ad} (${r.course.kod})` },
              {
                key: 'onaylandi',
                label: 'Durum',
                render: (r) => (
                  <span className={`badge ${r.onaylandi ? 'badge--success' : 'badge--pending'}`}>
                    {r.onaylandi ? 'Onaylı' : 'Bekliyor'}
                  </span>
                ),
              },
            ]}
            rows={enrollments}
            emptyText="Henüz kayıt yok."
            actions={[
              { label: 'Onayla', className: 'btn--approve', show: (row) => !row.onaylandi, onClick: approve },
              { label: 'Reddet', className: 'btn--danger-outline', show: (row) => !row.onaylandi, onClick: reject },
            ]}
          />
        )}
      </div>
    </>
  );
}
