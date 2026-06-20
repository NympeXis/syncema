import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../AuthContext';
import { useNavigate } from 'react-router-dom';
import { Trophy, Star, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Profile() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [watchlist, setWatchlist] = useState([]);
  const [activeTab, setActiveTab] = useState('watchlater'); // 'watchlater' or 'history'
  const [totalScore, setTotalScore] = useState(0);
  const { t } = useTranslation();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchWatchlist = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/watchlist/${user.username}`);
        setWatchlist(response.data);
      } catch (err) {
        console.error('Liste alınamadı', err);
      }
    };

    const fetchScore = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/user/score/${user.username}`);
        setTotalScore(res.data.score || 0);
      } catch (err) {
        console.error('Skor alınamadı', err);
      }
    };

    fetchWatchlist();
    fetchScore();
  }, [user, navigate]);

  const removeMovie = async (movieId, type) => {
    try {
      await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/watchlist`, {
        username: user.username,
        movieId,
        type
      });
      setWatchlist(prev => prev.filter(m => !(m.movie_id === movieId && m.type === type)));
    } catch (err) {
      console.error(err);
    }
  };

  const filteredList = watchlist.filter(m => m.type === activeTab);

  if (!user) return null;

  return (
    <div className="animate-fade-in" style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2>{t('profile.welcome')} <span style={{ color: 'var(--primary)' }}>{user.username}</span></h2>
          <p style={{ color: 'var(--text-muted)' }}>{t('profile.desc')}</p>
        </div>
        <button className="btn btn-secondary" onClick={() => { logout(); navigate('/login'); }}>{t('profile.logout')}</button>
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Trophy size={20} color="var(--primary)" /> {t('profile.badges')}</h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '150px', padding: '1rem', textAlign: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', opacity: totalScore >= 100 ? 1 : 0.4 }}>
            <Trophy size={32} color="#f59e0b" style={{ margin: '0 auto 0.5rem' }} />
            <h4 style={{ margin: '0 0 0.5rem 0' }}>{t('profile.badge1')}</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>{t('profile.badge1_desc')}</p>
          </div>
          <div style={{ flex: 1, minWidth: '150px', padding: '1rem', textAlign: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', opacity: watchlist.filter(m => m.type === 'watchlater').length >= 5 ? 1 : 0.4 }}>
            <Star size={32} color="#10b981" style={{ margin: '0 auto 0.5rem' }} />
            <h4 style={{ margin: '0 0 0.5rem 0' }}>{t('profile.badge2')}</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>{t('profile.badge2_desc')}</p>
          </div>
          <div style={{ flex: 1, minWidth: '150px', padding: '1rem', textAlign: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', opacity: watchlist.filter(m => m.type === 'history').length >= 1 ? 1 : 0.4 }}>
            <Users size={32} color="#6366f1" style={{ margin: '0 auto 0.5rem' }} />
            <h4 style={{ margin: '0 0 0.5rem 0' }}>{t('profile.badge3')}</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>{t('profile.badge3_desc')}</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          className={`btn ${activeTab === 'watchlater' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('watchlater')}
        >
          {t('profile.tab_watch')}
        </button>
        <button 
          className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('history')}
        >
          {t('profile.tab_history')}
        </button>
      </div>

      {filteredList.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <p>{t('profile.empty_list')}</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 180px), 1fr))', gap: '1.5rem' }}>
          {filteredList.map(movie => (
            <div key={movie.id} className="glass-panel" style={{ padding: '1rem', textAlign: 'center', position: 'relative' }}>
              <img 
                src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`} 
                alt={movie.title} 
                style={{ width: '100%', borderRadius: '8px', marginBottom: '1rem' }}
              />
              <h4 style={{ fontSize: '1rem', marginBottom: '0.5rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{movie.title}</h4>
              <button 
                onClick={() => removeMovie(movie.movie_id, activeTab)}
                style={{ background: 'rgba(239, 68, 68, 0.2)', color: 'var(--danger)', border: 'none', padding: '0.5rem', borderRadius: '8px', width: '100%', cursor: 'pointer' }}
              >
                {t('profile.remove')}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
