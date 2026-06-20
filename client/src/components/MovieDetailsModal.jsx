import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function MovieDetailsModal({ movieId, onClose }) {
  const [details, setDetails] = useState(null);
  const [cast, setCast] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const apiKey = import.meta.env.VITE_TMDB_API_KEY;
        const lang = i18n.language === 'en' ? 'en-US' : 'tr-TR';
        const [detRes, credRes, simRes] = await Promise.all([
          axios.get(`https://api.themoviedb.org/3/movie/${movieId}`, { params: { api_key: apiKey, language: lang } }),
          axios.get(`https://api.themoviedb.org/3/movie/${movieId}/credits`, { params: { api_key: apiKey, language: lang } }),
          axios.get(`https://api.themoviedb.org/3/movie/${movieId}/similar`, { params: { api_key: apiKey, language: lang } })
        ]);
        setDetails(detRes.data);
        setCast(credRes.data.cast.slice(0, 6)); // top 6 actors
        setSimilar(simRes.data.results.slice(0, 4));
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchAll();
  }, [movieId]);

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1rem' }}>
      <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', position: 'relative', padding: '0' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(0,0,0,0.5)', color: 'white', border: 'none', borderRadius: '50%', padding: '0.5rem', cursor: 'pointer', zIndex: 10 }}>
          <X size={24} />
        </button>

        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center' }}>{i18n.language === 'en' ? 'Loading...' : 'Yükleniyor...'}</div>
        ) : (
          <>
            <div style={{ height: '300px', width: '100%', position: 'relative' }}>
              <img src={`https://image.tmdb.org/t/p/w780${details.backdrop_path || details.poster_path}`} alt={details.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', background: 'linear-gradient(transparent, rgba(15,23,42,1))', padding: '2rem 1rem 1rem 1rem' }}>
                <h2 style={{ margin: 0, fontSize: '2rem' }}>{details.title}</h2>
                <p style={{ color: 'var(--text-muted)' }}>{details.release_date?.substring(0,4)} • {details.runtime} dk • ⭐ {details.vote_average?.toFixed(1)}</p>
              </div>
            </div>

            <div style={{ padding: '2rem' }}>
              <p style={{ lineHeight: '1.6', marginBottom: '2rem' }}>{details.overview || (i18n.language === 'en' ? "No overview available." : "Özet bulunmuyor.")}</p>

              <h3 style={{ marginBottom: '1rem', color: 'var(--primary)' }}>{i18n.language === 'en' ? 'Cast' : 'Oyuncu Kadrosu'}</h3>
              <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1rem' }}>
                {cast.map(c => (
                  <div key={c.id} style={{ minWidth: '100px', textAlign: 'center' }}>
                    <img src={c.profile_path ? `https://image.tmdb.org/t/p/w200${c.profile_path}` : 'https://via.placeholder.com/100x150'} alt={c.name} style={{ width: '100px', height: '150px', objectFit: 'cover', borderRadius: '8px', marginBottom: '0.5rem' }} />
                    <p style={{ fontSize: '0.8rem', margin: 0 }}>{c.name}</p>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{c.character}</p>
                  </div>
                ))}
              </div>

              <h3 style={{ marginBottom: '1rem', marginTop: '2rem' }}>{i18n.language === 'en' ? 'Similar Movies' : 'Benzer Filmler'}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '1rem' }}>
                {similar.map(s => (
                  <div key={s.id}>
                    <img src={`https://image.tmdb.org/t/p/w200${s.poster_path}`} alt={s.title} style={{ width: '100%', borderRadius: '8px' }} />
                    <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>{s.title}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
