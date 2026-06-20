import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navigation, Users, Trophy } from 'lucide-react';
import { AuthContext } from '../AuthContext';
import { useTranslation } from 'react-i18next';

export default function Home() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { t } = useTranslation();

  return (
    <div style={{ textAlign: 'center', marginTop: '4rem' }}>
      <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem', fontWeight: 800 }}>
        {t('home.welcome')} <span style={{ color: 'var(--primary)' }}>{user ? user.username : t('home.guest')}!</span>
      </h1>
      <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', marginBottom: '3rem', maxWidth: '600px', margin: '0 auto 3rem auto' }}>
        {t('home.desc')}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: '2rem' }}>
        <div className="glass-panel" style={{ padding: '2rem', transition: 'transform 0.3s ease', cursor: 'pointer' }} onClick={() => navigate('/mood')}>
          <Navigation size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{t('home.mood_title')}</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{t('home.mood_desc')}</p>
          <button className="btn btn-primary" style={{ width: '100%' }}>{t('home.mood_btn')}</button>
        </div>

        <div className="glass-panel" style={{ padding: '2rem', transition: 'transform 0.3s ease', cursor: 'pointer' }} onClick={() => navigate('/party')}>
          <Users size={48} color="var(--success)" style={{ marginBottom: '1rem' }} />
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{t('home.party_title')}</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{t('home.party_desc')}</p>
          <button className="btn btn-primary" style={{ width: '100%' }}>{t('home.party_btn')}</button>
        </div>

        <div className="glass-panel" style={{ padding: '2rem', transition: 'transform 0.3s ease', cursor: 'pointer' }} onClick={() => navigate('/quiz')}>
          <Trophy size={48} color="var(--warning)" style={{ marginBottom: '1rem' }} />
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{t('home.quiz_title')}</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{t('home.quiz_desc')}</p>
          <button className="btn btn-primary" style={{ width: '100%' }}>{t('home.quiz_btn')}</button>
        </div>
      </div>
    </div>
  );
}
