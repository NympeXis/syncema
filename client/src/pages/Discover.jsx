import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../AuthContext';
import { Heart, X, Info } from 'lucide-react';
import MovieDetailsModal from '../components/MovieDetailsModal';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

export default function Discover() {
  const [movies, setMovies] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeMovieId, setActiveMovieId] = useState(null);
  const { user } = useContext(AuthContext);
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const apiKey = import.meta.env.VITE_TMDB_API_KEY;
        const page = Math.floor(Math.random() * 50) + 1;
        const response = await axios.get(`https://api.themoviedb.org/3/discover/movie`, {
          params: { 
            api_key: apiKey, 
            language: i18n.language === 'en' ? 'en-US' : 'tr-TR', 
            page,
            sort_by: 'popularity.desc',
            'vote_average.gte': 6.0,
            'vote_count.gte': 500,
            with_original_language: 'en',
            include_adult: false
          }
        });
        setMovies(response.data.results.filter(m => m.poster_path));
      } catch (error) {
        console.error(error);
      }
      setLoading(false);
    };
    fetchMovies();
  }, []);

  const handleSwipe = async (direction) => {
    if (movies.length === 0) return;
    const currentMovie = movies[currentIndex];

    if (direction === 'right') {
      if (!user) {
        toast.error(t('discover.login_alert'));
      } else {
        try {
          await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/watchlist`, {
            username: user.username,
            movieId: currentMovie.id,
            title: currentMovie.title,
            posterPath: currentMovie.poster_path,
            type: 'watchlater'
          });
        } catch (e) {
          console.error(e);
        }
      }
    }

    if (currentIndex < movies.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      toast(t('discover.reload_alert'), { icon: '🔄' });
      window.location.reload();
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '5rem' }}>{t('discover.loading')}</div>;
  if (movies.length === 0) return null;

  const currentMovie = movies[currentIndex];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '2rem' }}>
      <h2 style={{ marginBottom: '0.5rem' }}>{t('discover.title')}</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
        {t('discover.desc')}
      </p>

      <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '1rem', position: 'relative', overflow: 'hidden' }}>
        <img 
          src={`https://image.tmdb.org/t/p/w500${currentMovie.poster_path}`} 
          alt={currentMovie.title} 
          className="watch-party-poster"
          style={{ width: '100%', borderRadius: '12px', height: '550px', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', bottom: '1rem', left: '1rem', right: '1rem', background: 'rgba(0,0,0,0.7)', padding: '1rem', borderRadius: '12px', backdropFilter: 'blur(5px)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1.2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {currentMovie.title}
            </h3>
            <button className="btn" style={{ padding: '0.5rem', background: 'transparent' }} onClick={() => setActiveMovieId(currentMovie.id)}>
              <Info size={24} color="var(--primary)" />
            </button>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0.5rem 0' }}>⭐ {currentMovie.vote_average?.toFixed(1)} / 10</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '2rem', marginTop: '2rem' }}>
        <button 
          onClick={() => handleSwipe('left')} 
          style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', border: '2px solid var(--danger)', color: 'var(--danger)', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', transition: 'transform 0.2s' }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <X size={32} />
        </button>
        <button 
          onClick={() => handleSwipe('right')} 
          style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', border: '2px solid var(--success)', color: 'var(--success)', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', transition: 'transform 0.2s' }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <Heart size={32} />
        </button>
      </div>

      {activeMovieId && <MovieDetailsModal movieId={activeMovieId} onClose={() => setActiveMovieId(null)} />}
    </div>
  );
}
