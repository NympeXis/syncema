import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { Navigation, Users, Trophy, User, Compass } from 'lucide-react';
import { AuthContext } from '../AuthContext';
import { useTranslation } from 'react-i18next';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'tr' ? 'en' : 'tr';
    i18n.changeLanguage(newLang);
    localStorage.setItem('app_language', newLang);
    window.location.reload();
  };

  return (
    <nav className="navbar">
      <NavLink to="/" className="nav-brand">
        🎬 Syncema
      </NavLink>
      <div className="nav-links">
        <NavLink to="/discover" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Compass size={18} /> {t('navbar.discover')}
          </span>
        </NavLink>
        <NavLink to="/mood" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Navigation size={18} /> {t('navbar.mood')}
          </span>
        </NavLink>
        <NavLink to="/party" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={18} /> {t('navbar.party')}
          </span>
        </NavLink>
        <NavLink to="/quiz" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Trophy size={18} /> {t('navbar.quiz')}
          </span>
        </NavLink>
        <NavLink to="/leaderboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
             {t('navbar.leaderboard')}
          </span>
        </NavLink>
        
        <div style={{ display: 'flex', alignItems: 'center', borderLeft: '1px solid var(--glass-border)', paddingLeft: '1rem', marginLeft: '1rem' }}>
          <button onClick={toggleLanguage} className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem', marginRight: '1rem', background: 'rgba(255,255,255,0.1)', color: 'white' }}>
            {i18n.language === 'tr' ? '🇺🇸 EN' : '🇹🇷 TR'}
          </button>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{user.username}</span>
              <NavLink to="/profile" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', textDecoration: 'none' }}>{t('navbar.profile')}</NavLink>
              <button onClick={logout} className="btn btn-secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}>Çıkış</button>
            </div>
          ) : (
            <NavLink to="/login" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <User size={18} /> {t('navbar.login')}
              </span>
            </NavLink>
          )}
        </div>
      </div>
    </nav>
  );
}
