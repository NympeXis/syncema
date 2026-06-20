import React, { useState, useContext } from 'react';
import axios from 'axios';
import { Play, Bookmark, Eye, Info } from 'lucide-react';
import TrailerModal from '../components/TrailerModal';
import MovieDetailsModal from '../components/MovieDetailsModal';
import { AuthContext } from '../AuthContext';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

const MOODS = [
  { id: 'happy', label: 'Mutlu & Eğlenceli', icon: '😄', genres: '35,10751' },
  { id: 'sad', label: 'Duygusal', icon: '😢', genres: '18,10749' },
  { id: 'excited', label: 'Aksiyon & Heyecan', icon: '🔥', genres: '28,12' },
  { id: 'scared', label: 'Korku & Gerilim', icon: '👻', genres: '27,53' },
  { id: 'think', label: 'Zihin Açıcı', icon: '🧠', genres: '878,9648' }
];

export default function MoodFinder() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMood, setSelectedMood] = useState(null);
  const [activeTrailerId, setActiveTrailerId] = useState(null);
  const [activeInfoId, setActiveInfoId] = useState(null);
  const [aiQuery, setAiQuery] = useState('');
  const { user } = useContext(AuthContext);
  const { t, i18n } = useTranslation();

  const fetchMovies = async (genres) => {
    setLoading(true);
    try {
      const apiKey = import.meta.env.VITE_TMDB_API_KEY;
      const response = await axios.get(`https://api.themoviedb.org/3/discover/movie`, {
        params: {
          api_key: apiKey,
          with_genres: genres,
          language: i18n.language === 'en' ? 'en-US' : 'tr-TR',
          sort_by: 'popularity.desc',
          'vote_count.gte': 1000, 
          with_original_language: 'en', 
          page: Math.floor(Math.random() * 3) + 1
        }
      });
      setMovies(response.data.results.slice(0, 8));
    } catch (error) {
      console.error('Error fetching movies:', error);
    }
    setLoading(false);
  };

  const handleAiSearch = async (e) => {
    e.preventDefault();
    if (!aiQuery) return;
    setLoading(true);

    const query = aiQuery.toLowerCase();
    let genreId = '';
    let year = '';

    if (query.includes('uzay') || query.includes('bilim') || query.includes('sci-fi')) genreId = '878';
    else if (query.includes('aksiyon') || query.includes('dövüş') || query.includes('silah')) genreId = '28';
    else if (query.includes('korku') || query.includes('gerilim') || query.includes('kan')) genreId = '27';
    else if (query.includes('komedi') || query.includes('gül') || query.includes('eğlence')) genreId = '35';
    else if (query.includes('aşk') || query.includes('romantik')) genreId = '10749';
    else if (query.includes('dram') || query.includes('ağla') || query.includes('üzücü')) genreId = '18';
    else if (query.includes('tarih') || query.includes('savaş')) genreId = '36';

    const yearMatch = query.match(/\b(19|20)\d{2}\b/);
    if (yearMatch) year = yearMatch[0];

    try {
      const apiKey = import.meta.env.VITE_TMDB_API_KEY;
      const response = await axios.get(`https://api.themoviedb.org/3/discover/movie`, {
        params: { 
            api_key: apiKey, 
            language: i18n.language === 'en' ? 'en-US' : 'tr-TR', 
            sort_by: 'popularity.desc',
            'vote_count.gte': 500,
            with_genres: genreId,
            primary_release_year: year
        }
      });
      setMovies(response.data.results);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const addToWatchlist = async (movie, type) => {
    if (!user) {
      toast.error(t('mood.login_alert'));
      return;
    }
    try {
      await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/watchlist`, {
        username: user.username,
        movieId: movie.id,
        title: movie.title,
        posterPath: movie.poster_path,
        type: type
      });
      toast.success(type === 'watchlater' ? t('mood.added_watch') : t('mood.added_history'));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMoodSelect = (mood) => {
    setSelectedMood(mood.id);
    fetchMovies(mood.genres);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{t('mood.title')}</h1>
        <p style={{ color: 'var(--text-muted)' }}>{t('mood.desc')}</p>
      
        {/* AI Assistant Chatbox */}
        <div className="glass-panel" style={{ marginTop: '1.5rem', padding: '1.5rem', border: '1px solid var(--primary)', background: 'rgba(99, 102, 241, 0.05)' }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>{t('mood.ai_title')}</h3>
          <form onSubmit={handleAiSearch} style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              type="text" 
              className="input-field" 
              placeholder={t('mood.ai_placeholder')} 
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? t('mood.ai_loading') : t('mood.ai_btn')}
            </button>
          </form>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '3rem' }}>
        {MOODS.map(mood => (
          <button
            key={mood.id}
            onClick={() => handleMoodSelect(mood)}
            className={`btn ${selectedMood === mood.id ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '1.2rem', padding: '1rem 2rem' }}
          >
            {mood.icon} {i18n.language === 'en' ? mood.id.charAt(0).toUpperCase() + mood.id.slice(1) : mood.label}
          </button>
        ))}
      </div>

      {loading && <div style={{ textAlign: 'center' }}><h3>{t('mood.searching')}</h3></div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))', gap: '2rem' }}>
        {!loading && movies.map(movie => (
          <div key={movie.id} className="glass-panel" style={{ overflow: 'hidden' }}>
            {movie.poster_path ? (
              <img 
                src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`} 
                alt={movie.title} 
                style={{ width: '100%', height: '350px', objectFit: 'cover' }}
              />
            ) : (
              <div style={{ width: '100%', height: '350px', background: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t('mood.no_image')}</div>
            )}
            <div style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{movie.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                ⭐ {movie.vote_average?.toFixed(1)} / 10
              </p>
              <button onClick={() => setActiveTrailerId(movie.id)} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', width: '100%', marginBottom: '0.5rem' }}>
                <Play size={18} /> {t('mood.trailer')}
              </button>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => setActiveInfoId(movie.id)} className="btn btn-secondary" style={{ padding: '0.5rem', borderRadius: '8px', flex: 1 }} title="Detaylar">
                  <Info size={20} />
                </button>
                <button onClick={() => addToWatchlist(movie, 'watchlater')} className="btn" style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', flex: 1 }} title="Daha Sonra İzle">
                  <Bookmark size={20} />
                </button>
                <button onClick={() => addToWatchlist(movie, 'history')} className="btn" style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', flex: 1 }} title="İzledim">
                  <Eye size={20} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {activeTrailerId && (
        <TrailerModal movieId={activeTrailerId} onClose={() => setActiveTrailerId(null)} />
      )}
      {activeInfoId && (
        <MovieDetailsModal movieId={activeInfoId} onClose={() => setActiveInfoId(null)} />
      )}
    </div>
  );
}
