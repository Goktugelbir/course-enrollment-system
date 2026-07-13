import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useTheme } from '../hooks/useTheme.js';
import { useToast } from '../components/ToastContext.jsx';

function homeForRole(rol) {
  if (rol === 'ADMIN') return '/';
  if (rol === 'OGRETMEN') return '/ogretmen-panel';
  return '/ogrenci-panel';
}

export function LoginPage() {
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [ad, setAd] = useState('');
  const [soyad, setSoyad] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [rol, setRol] = useState('OGRENCI');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const { theme, toggle } = useTheme();
  const { login } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();

  const isRegister = mode === 'register';

  function switchMode() {
    setMode(isRegister ? 'login' : 'register');
  }

  function handleForgot(e) {
    e.preventDefault();
    showToast('Şifre sıfırlama bağlantısı için yöneticinizle iletişime geçin.', 'success');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    if (isRegister && (!ad.trim() || !soyad.trim())) {
      showToast('Lütfen ad ve soyadınızı girin.', 'error');
      return;
    }
    if (!email.trim() || !password) {
      showToast('Lütfen e-posta ve şifrenizi girin.', 'error');
      return;
    }
    if (isRegister && password !== password2) {
      showToast('Şifreler eşleşmiyor.', 'error');
      return;
    }

    setLoading(true);
    try {
      if (isRegister) {
        await authApi.register({ ad: ad.trim(), soyad: soyad.trim(), email: email.trim(), sifre: password, rol });
        showToast('Kayıt başarılı, giriş yapabilirsiniz.', 'success');
        setMode('login');
        setPassword('');
        setPassword2('');
        setLoading(false);
      } else {
        const result = await authApi.login({ email: email.trim(), sifre: password, beniHatirlat: remember });
        login(result);
        navigate(homeForRole(result?.rol));
      }
    } catch (err) {
      showToast(err.message || 'İşlem başarısız, lütfen tekrar deneyin.', 'error');
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <button
        type="button"
        className="theme-toggle auth-theme-toggle"
        aria-label="Temayı değiştir"
        onClick={toggle}
      >
        {theme === 'dark' ? '☀' : '☾'}
      </button>

      <div className="auth-wrap">
        <div className="auth-card">
          <div className="auth-header">
            <span className="brand__logo">A</span>
            <h1 className="auth-title">Kayıt Sistemi</h1>
            <p className="auth-subtitle">{isRegister ? 'Yeni bir hesap oluşturun' : 'Hesabınıza giriş yapın'}</p>
          </div>

          <form className="auth-form" noValidate onSubmit={handleSubmit}>
            {isRegister && (
              <div className="auth-name-row">
                <div className="field">
                  <label htmlFor="ad">Ad</label>
                  <input id="ad" type="text" autoComplete="given-name" placeholder="Ad" value={ad} onChange={(e) => setAd(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="soyad">Soyad</label>
                  <input id="soyad" type="text" autoComplete="family-name" placeholder="Soyad" value={soyad} onChange={(e) => setSoyad(e.target.value)} />
                </div>
              </div>
            )}

            {isRegister && (
              <div className="field auth-role-field">
                <label>Kimsiniz?</label>
                <div className="auth-role-row">
                  <label className="auth-role-option">
                    <input type="radio" name="rol" value="OGRENCI" checked={rol === 'OGRENCI'} onChange={() => setRol('OGRENCI')} />
                    Öğrenci
                  </label>
                  <label className="auth-role-option">
                    <input type="radio" name="rol" value="OGRETMEN" checked={rol === 'OGRETMEN'} onChange={() => setRol('OGRETMEN')} />
                    Öğretmen
                  </label>
                </div>
              </div>
            )}

            <div className="field">
              <label htmlFor="email">E-posta</label>
              <input id="email" type="email" autoComplete="username" placeholder="ornek@academix.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div className="field">
              <label htmlFor="password">Şifre</label>
              <div className="auth-password-wrap">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  aria-label="Şifreyi göster/gizle"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            {isRegister && (
              <div className="field">
                <label htmlFor="password2">Şifre Tekrar</label>
                <input id="password2" type="password" autoComplete="new-password" placeholder="••••••••" value={password2} onChange={(e) => setPassword2(e.target.value)} />
              </div>
            )}

            {!isRegister && (
              <div className="auth-row">
                <label className="auth-remember">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                  Beni hatırlat
                </label>
                <a href="#" className="auth-link" onClick={handleForgot}>Şifremi unuttum</a>
              </div>
            )}

            <button type="submit" className="btn btn--primary auth-submit" disabled={loading}>
              {loading ? (isRegister ? 'Kayıt oluşturuluyor…' : 'Giriş yapılıyor…') : (isRegister ? 'Kayıt Ol' : 'Giriş Yap')}
            </button>

            <div className="auth-switch">
              <span>{isRegister ? 'Zaten hesabınız var mı? ' : 'Hesabınız yok mu? '}</span>
              <a href="#" className="auth-link" onClick={(e) => { e.preventDefault(); switchMode(); }}>
                {isRegister ? 'Giriş Yap' : 'Kayıt Ol'}
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
