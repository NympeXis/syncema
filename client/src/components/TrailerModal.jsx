import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function TrailerModal({ movieId, onClose }) {
  const [trailerKey, setTrailerKey] = useState(null);
  const { i18n } = useTranslation();

  useEffect(() => {
    const fetchTrailer = async () => {
      try {
        const apiKey = import.meta.env.VITE_TMDB_API_KEY;
        const res = await axios.get(`https://api.themoviedb.org/3/movie/${movieId}/videos`, {
          params: { api_key: apiKey }
        });
        const trailer = res.data.results.find(vid => vid.type === 'Trailer' && vid.site === 'YouTube') 
                     || res.data.results.find(vid => vid.site === 'YouTube');
        if (trailer) setTrailerKey(trailer.key);
      } catch (err) {
        console.error(err);
      }
    };
    if (movieId) fetchTrailer();
  }, [movieId]);

  return (
    <div className="animate-fade-in" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(5px)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div className="glass-panel" style={{ padding: '2rem', width: '90%', maxWidth: '800px', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '15px', right: '15px', background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
          <X size={30} />
        </button>
        {trailerKey ? (
          <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', marginTop: '1rem' }}>
            <iframe 
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
              src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`} 
              title="Trailer" 
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
            ></iframe>
          </div>
        ) : (
          <p style={{ textAlign: 'center', padding: '4rem', fontSize: '1.2rem' }}>{i18n.language === 'en' ? 'Trailer not found. 😢' : 'Fragman bulunamadı. 😢'}</p>
        )}
      </div>
    </div>
  );
}
