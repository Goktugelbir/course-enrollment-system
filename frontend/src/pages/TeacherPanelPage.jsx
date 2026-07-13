import { useEffect, useState } from 'react';
import { courseApi } from '../api/courses.js';
import { enrollmentApi } from '../api/enrollments.js';
import { Table } from '../components/Table.jsx';
import { FormModal } from '../components/FormModal.jsx';
import { useToast } from '../components/ToastContext.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

export function TeacherPanelPage() {
  const { auth } = useAuth();
  const teacherId = auth.ogretmenId;
  const [courses, setCourses] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [editingCourse, setEditingCourse] = useState(null);
  const [ad, setAd] = useState('');
  const [kod, setKod] = useState('');
  const [kredi, setKredi] = useState('');
  const [kontenjan, setKontenjan] = useState('');
  const showToast = useToast();

  async function load() {
    setCourses(null);
    try {
      const [c, e] = await Promise.all([courseApi.byTeacher(teacherId), enrollmentApi.list()]);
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

  const myRequests = enrollments.filter((e) => e.course.teacher?.id === teacherId);

  async function handleCreateCourse(e) {
    e.preventDefault();
    const krediNum = Number(kredi);
    if (!ad.trim() || !kod.trim() || !krediNum) {
      showToast('Ders adı, kod ve kredi girin.', 'error');
      return;
    }
    try {
      await courseApi.create({
        ad: ad.trim(),
        kod: kod.trim(),
        kredi: krediNum,
        kontenjan: kontenjan ? Number(kontenjan) : null,
        teacher: { id: teacherId },
      });
      showToast('Ders oluşturuldu.', 'success');
      setAd('');
      setKod('');
      setKredi('');
      setKontenjan('');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function approve(row) {
    try {
      await enrollmentApi.approve(row.id);
      showToast('Kayıt onaylandı.', 'success');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function reject(row) {
    try {
      await enrollmentApi.reject(row.id);
      showToast('Kayıt reddedildi.', 'success');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <>
      <div className="panel-section">
        <h2>Derslerim</h2>

        <div className="form-card">
          <div className="form-card__title">Yeni Ders Oluştur</div>
          <form className="inline-form" onSubmit={handleCreateCourse}>
            <div className="field">
              <label>Ders Adı</label>
              <input type="text" value={ad} onChange={(e) => setAd(e.target.value)} required />
            </div>
            <div className="field">
              <label>Kod</label>
              <input type="text" value={kod} onChange={(e) => setKod(e.target.value)} required />
            </div>
            <div className="field">
              <label>Kredi</label>
              <input type="number" min="1" value={kredi} onChange={(e) => setKredi(e.target.value)} required />
            </div>
            <div className="field">
              <label>Kontenjan (boş = sınırsız)</label>
              <input type="number" min="1" value={kontenjan} onChange={(e) => setKontenjan(e.target.value)} />
            </div>
            <button type="submit" className="btn btn--primary">Ders Oluştur</button>
          </form>
        </div>

        <div className="table-wrap">
          {courses === null ? (
            <p className="loading">Yükleniyor...</p>
          ) : (
            <Table
              columns={[
                { key: 'ad', label: 'Ders' },
                { key: 'kod', label: 'Kod', muted: true },
                { key: 'kredi', label: 'Kredi', muted: true },
                { key: 'kontenjan', label: 'Kontenjan', muted: true, render: (r) => r.kontenjan ?? 'Sınırsız' },
              ]}
              rows={courses}
              emptyText="Henüz dersiniz bulunmuyor."
              actions={[
                { label: 'Kontenjan Düzenle', className: 'btn--link edit', onClick: (row) => setEditingCourse(row) },
              ]}
            />
          )}
        </div>
      </div>

      <div className="panel-section">
        <h2>Kayıt İstekleri</h2>
        <div className="table-wrap">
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
            rows={myRequests}
            emptyText="Henüz kayıt isteği yok."
            actions={[
              { label: 'Onayla', className: 'btn--approve', show: (row) => !row.onaylandi, onClick: approve },
              { label: 'Reddet', className: 'btn--danger-outline', show: (row) => !row.onaylandi, onClick: reject },
            ]}
          />
        </div>
      </div>

      {editingCourse && (
        <FormModal
          title={`Kontenjan Düzenle: ${editingCourse.ad}`}
          fields={[{ name: 'kontenjan', label: 'Kontenjan (boş = sınırsız)', type: 'number' }]}
          initialData={{ kontenjan: editingCourse.kontenjan }}
          onSubmit={async (data) => {
            await courseApi.update(editingCourse.id, {
              ad: editingCourse.ad,
              kod: editingCourse.kod,
              kredi: editingCourse.kredi,
              kontenjan: data.kontenjan || null,
              teacher: { id: teacherId },
            });
            showToast('Kontenjan güncellendi.', 'success');
            load();
          }}
          onClose={() => setEditingCourse(null)}
        />
      )}
    </>
  );
}
