import { useEffect, useState } from 'react';
import { courseApi } from '../api/courses.js';
import { enrollmentApi } from '../api/enrollments.js';
import { Table } from '../components/Table.jsx';
import { useToast } from '../components/ToastContext.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

export function StudentPanelPage() {
  const { auth } = useAuth();
  const studentId = auth.ogrenciId;
  const [courses, setCourses] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const showToast = useToast();

  async function load() {
    setCourses(null);
    try {
      const [c, e] = await Promise.all([courseApi.list(), enrollmentApi.list()]);
      setCourses(c);
      setEnrollments(e);
    } catch (err) {
      setCourses([]);
      showToast(err.message, 'error');
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const myEnrollments = enrollments.filter((e) => e.student.id === studentId);
  const myCourseIds = new Set(myEnrollments.map((e) => e.course.id));
  const enrollmentCountByCourse = enrollments.reduce((acc, e) => {
    acc[e.course.id] = (acc[e.course.id] || 0) + 1;
    return acc;
  }, {});
  const isFull = (row) => row.kontenjan != null && (enrollmentCountByCourse[row.id] || 0) >= row.kontenjan;

  async function enroll(row) {
    try {
      await enrollmentApi.select(studentId, row.id);
      showToast('Derse kayıt isteği gönderildi.', 'success');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <>
      <div className="panel-section">
        <h2>Tüm Dersler</h2>
        <div className="table-wrap">
          {courses === null ? (
            <p className="loading">Yükleniyor...</p>
          ) : (
            <Table
              columns={[
                { key: 'ad', label: 'Ders' },
                { key: 'kod', label: 'Kod', muted: true },
                { key: 'kredi', label: 'Kredi', muted: true },
                {
                  key: 'kontenjan',
                  label: 'Kontenjan',
                  render: (r) => {
                    if (r.kontenjan == null) return 'Sınırsız';
                    const dolu = enrollmentCountByCourse[r.id] || 0;
                    return dolu >= r.kontenjan ? `${dolu} / ${r.kontenjan} (Dolu)` : `${dolu} / ${r.kontenjan}`;
                  },
                },
                { key: 'teacher', label: 'Öğretmen', render: (r) => (r.teacher ? `${r.teacher.ad} ${r.teacher.soyad}` : '—') },
              ]}
              rows={courses}
              emptyText="Henüz ders bulunmuyor."
              actions={[
                {
                  label: 'Kayıt Ol',
                  className: 'btn--approve',
                  show: (row) => !myCourseIds.has(row.id) && !isFull(row),
                  onClick: enroll,
                },
              ]}
            />
          )}
        </div>
      </div>

      <div className="panel-section">
        <h2>Kayıtlarım</h2>
        <div className="table-wrap">
          <Table
            columns={[
              { key: 'course', label: 'Ders', render: (r) => `${r.course.ad} (${r.course.kod})` },
              { key: 'kredi', label: 'Kredi', muted: true, render: (r) => r.course.kredi },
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
            rows={myEnrollments}
            emptyText="Henüz bir derse kayıt olmadınız."
          />
        </div>
      </div>
    </>
  );
}
