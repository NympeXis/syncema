import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const endpoint = isLogin ? '/login' : '/register';
    
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${endpoint}`, { username, password });
      if (response.data.success) {
        if (isLogin) {
          login(response.data.token, response.data.username);
          navigate('/');
        } else {
          setIsLogin(true);
          setError(i18n.language === 'en' ? 'Registration successful! You can now login.' : 'Kayıt başarılı! Şimdi giriş yapabilirsiniz.');
        }
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Bir hata oluştu.');
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center', marginTop: '4rem' }}>
      <div className="glass-panel" style={{ padding: '3rem', maxWidth: '400px', width: '100%' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>{isLogin ? t('navbar.login') : (i18n.language === 'en' ? 'Register' : 'Kayıt Ol')}</h2>
        
        {error && <div style={{ background: 'rgba(239, 68, 68, 0.2)', color: error.includes('başarılı') || error.includes('successful') ? 'var(--success)' : 'var(--danger)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem' }}>
            <input 
              type="text" 
              className="input-field" 
              placeholder={i18n.language === 'en' ? 'Username' : 'Kullanıcı Adı'} 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              required 
            />
          </div>
          <div style={{ marginBottom: '2rem' }}>
            <input 
              type="password" 
              className="input-field" 
              placeholder={i18n.language === 'en' ? 'Password' : 'Şifre'} 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '1rem' }}>
            {isLogin ? t('navbar.login') : (i18n.language === 'en' ? 'Register' : 'Kayıt Ol')}
          </button>
        </form>
        
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => {setIsLogin(!isLogin); setError('');}}>
          {isLogin ? (i18n.language === 'en' ? "Don't have an account? Register" : "Hesabın yok mu? Kayıt Ol") : (i18n.language === 'en' ? "Already have an account? Login" : "Zaten hesabın var mı? Giriş Yap")}
        </p>
      </div>
    </div>
  );
}
