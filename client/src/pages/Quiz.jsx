import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Quiz() {
  const [movies, setMovies] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState(null); // null, 'scene', 'year', 'actor'
  const [timeLeft, setTimeLeft] = useState(10);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const [allMoviesPool, setAllMoviesPool] = useState([]);

  const startQuiz = async (cat) => {
    setCategory(cat);
    setLoading(true);
    try {
      const apiKey = import.meta.env.VITE_TMDB_API_KEY;
      const response = await axios.get(`https://api.themoviedb.org/3/discover/movie`, {
        params: { 
            api_key: apiKey, 
            language: i18n.language === 'en' ? 'en-US' : 'tr-TR', 
            sort_by: 'popularity.desc',
            'vote_count.gte': cat === 'scene' ? 300 : 1000, 
            with_original_language: 'en',
            page: Math.floor(Math.random() * 50) + 1 // 50 farklı sayfa arasından rastgele çeker
        }
      });
      
      let fetchedMovies = response.data.results.filter(m => m.poster_path && m.backdrop_path && m.release_date);
      fetchedMovies = fetchedMovies.sort(() => Math.random() - 0.5); // Karıştır
      setAllMoviesPool(fetchedMovies);

      let quizMovies = fetchedMovies.slice(0, 5); // 5 soruluk quiz

      // Eğer sahne modundaysak, ana arka planı değil, filmin içinden RASTGELE bir sahneyi çekelim
      if (cat === 'scene') {
        quizMovies = await Promise.all(quizMovies.map(async (movie) => {
          try {
            const imgRes = await axios.get(`https://api.themoviedb.org/3/movie/${movie.id}/images`, {
              params: { api_key: apiKey, include_image_language: 'null,en' }
            });
            const backdrops = imgRes.data.backdrops;
            const pureScenes = backdrops.filter(img => img.iso_639_1 === null);

            if (pureScenes && pureScenes.length > 0) {
              const randomIdx = pureScenes.length > 3 ? Math.floor(Math.random() * (pureScenes.length - 2)) + 2 : Math.floor(Math.random() * pureScenes.length);
              movie.backdrop_path = pureScenes[randomIdx].file_path;
            } else if (backdrops && backdrops.length > 1) {
              const randomIdx = Math.floor(Math.random() * (backdrops.length - 1)) + 1;
              movie.backdrop_path = backdrops[randomIdx].file_path;
            }
          } catch (e) {
            console.error(e);
          }
          return movie;
        }));
      } else if (cat === 'actor') {
        const personRes = await axios.get(`https://api.themoviedb.org/3/person/popular`, {
          params: { api_key: apiKey, language: 'en-US', page: Math.floor(Math.random() * 5) + 1 }
        });
        const people = personRes.data.results.filter(p => p.profile_path && p.known_for_department === 'Acting');
        
        let quizQuestions = [];
        for (let i=0; i<5; i++) {
            const randomActor = people[Math.floor(Math.random() * people.length)];
            const creditsRes = await axios.get(`https://api.themoviedb.org/3/person/${randomActor.id}/movie_credits`, {
              params: { api_key: apiKey, language: i18n.language === 'en' ? 'en-US' : 'tr-TR' }
            });
            const validMovies = creditsRes.data.cast.filter(m => m.title && m.poster_path && m.vote_count > 500);
            if (validMovies.length > 0) {
              const correctMovie = validMovies[Math.floor(Math.random() * validMovies.length)];
              quizQuestions.push({
                type: 'actor',
                actorName: randomActor.name,
                actorImage: randomActor.profile_path,
                correctTitle: correctMovie.title,
                wrongPool: fetchedMovies.map(m => m.title).filter(t => t !== correctMovie.title)
              });
            }
        }
        setMovies(quizQuestions);
        generateOptions(quizQuestions, [], 0, cat);
        setLoading(false);
        setTimeLeft(10);
        return;
      }

      setMovies(quizMovies);
      generateOptions(quizMovies, fetchedMovies, 0, cat);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
    setTimeLeft(10);
  };

  const generateOptions = (quizList, poolList, questionIndex, cat) => {
    if (questionIndex >= 5 || questionIndex >= quizList.length) {
      setShowScore(true);
      return;
    }

    if (cat === 'actor') {
      const q = quizList[questionIndex];
      let wrongOptions = [];
      while(wrongOptions.length < 3) {
        const rand = q.wrongPool[Math.floor(Math.random() * q.wrongPool.length)];
        if (!wrongOptions.includes(rand)) wrongOptions.push(rand);
      }
      const allOptions = [q.correctTitle, ...wrongOptions].sort(() => Math.random() - 0.5);
      setOptions(allOptions);
      return;
    }

    const currentMovie = quizList[questionIndex];
    let correctOption = cat === 'scene' ? currentMovie.title : currentMovie.release_date.substring(0, 4);
    
    // Rastgele 3 yanlış seçenek bul
    let wrongOptions = [];
    while(wrongOptions.length < 3) {
      const randomMovie = poolList[Math.floor(Math.random() * poolList.length)];
      let opt = cat === 'scene' ? randomMovie.title : randomMovie.release_date.substring(0, 4);
      if (opt !== correctOption && !wrongOptions.includes(opt)) {
        wrongOptions.push(opt);
      }
    }

    const allOptions = [correctOption, ...wrongOptions].sort(() => Math.random() - 0.5);
    setOptions(allOptions);
  };

  useEffect(() => {
    if (showScore && user) {
      axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/score`, {
        username: user.username,
        score: score,
        category: category === 'scene' ? (i18n.language === 'en' ? 'Scene Guess' : 'Sahne Tahmini') : (i18n.language === 'en' ? 'Year Guess' : 'Yıl Tahmini')
      }).catch(err => console.error('Skor kaydedilemedi', err));
    }
  }, [showScore]);

  useEffect(() => {
    if (category && !showScore && !loading) {
      if (timeLeft === 0) {
        handleAnswer(null); // Süre bittiğinde otomatik yanlış sayıp geçer
        return;
      }
      const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft, category, showScore, loading]);

  const handleAnswer = (answer) => {
    const currentMovie = movies[currentQuestion];
    if (answer !== null) {
      let isCorrect = false;
      if (category === 'actor') isCorrect = answer === currentMovie.correctTitle;
      else if (category === 'scene') isCorrect = answer === currentMovie.title;
      else isCorrect = answer === currentMovie.release_date.substring(0, 4);

      if (isCorrect) {
        setScore(score + 10);
      }
    }

    setTimeLeft(10); // Süreyi sıfırla
    setCurrentQuestion(currentQuestion + 1);
    generateOptions(movies, allMoviesPool, currentQuestion + 1, category);
  };

  if (category === null) {
    return (
      <div className="animate-fade-in" style={{ textAlign: 'center', marginTop: '3rem' }}>
        <h2>{t('quiz.title')}</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{t('quiz.desc')}</p>
        
        {!user && <p style={{ color: 'var(--danger)', marginBottom: '1rem', background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: '8px', display: 'inline-block' }}>{i18n.language === 'en' ? 'You must be logged in to enter the leaderboard!' : 'Liderlik tablosuna girmek için önce giriş yapmalısın!'}</p>}

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button className="glass-panel btn" style={{ padding: '2rem', width: '250px', border: '1px solid var(--danger)' }} onClick={() => startQuiz('scene')}>
            <h3 style={{ marginBottom: '0.5rem', color: 'var(--danger)' }}>🔥 {i18n.language === 'en' ? 'Hardcore Scene' : 'Hardcore Sahne'}</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{i18n.language === 'en' ? '10 sec! Zoomed scenes and lesser-known movies.' : '10 sn süre! Yakınlaştırılmış sahneler ve daha az bilinen filmler.'}</p>
          </button>
          <button className="glass-panel btn" style={{ padding: '2rem', width: '250px' }} onClick={() => startQuiz('actor')}>
            <h3 style={{ marginBottom: '0.5rem', color: 'var(--primary)' }}>🎭 {i18n.language === 'en' ? 'Actor Hunt' : 'Oyuncu Avı'}</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{i18n.language === 'en' ? 'Look at the actor, find their movie.' : 'Aktörün fotoğrafına bak, hangi filmde oynadığını bul.'}</p>
          </button>
          <button className="glass-panel btn" style={{ padding: '2rem', width: '250px' }} onClick={() => startQuiz('year')}>
            <h3 style={{ marginBottom: '0.5rem' }}>📅 {i18n.language === 'en' ? 'Year Guess' : 'Yıl Tahmini'}</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{i18n.language === 'en' ? 'Guess the release year from the poster.' : 'Afişe ve isme bakıp filmin çıkış yılını bul.'}</p>
          </button>
        </div>
      </div>
    );
  }

  if (loading || movies.length === 0) {
    return <div style={{ textAlign: 'center', marginTop: '3rem' }}><h3>{i18n.language === 'en' ? 'Preparing questions...' : 'Sorular hazırlanıyor... 🎲'}</h3></div>;
  }

  if (showScore) {
    return (
      <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center', marginTop: '3rem' }}>
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', maxWidth: '500px', width: '100%' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{t('quiz.result_title')}</h2>
          <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>{t('quiz.result_score')}: <strong style={{ color: 'var(--primary)', fontSize: '2rem' }}>{score}</strong></p>
          
          {!user && <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>{i18n.language === 'en' ? 'Score could not be saved because you are not logged in.' : 'Skorun kaydedilemedi çünkü giriş yapmadın.'}</p>}

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => { setCategory(null); setCurrentQuestion(0); setScore(0); setShowScore(false); }}>{t('quiz.result_retry')}</button>
            <button className="btn btn-secondary" onClick={() => navigate('/leaderboard')}>{t('navbar.leaderboard')}</button>
          </div>
        </div>
      </div>
    );
  }

  const movie = movies[currentQuestion];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
      <div className="glass-panel" style={{ padding: '2rem', maxWidth: '600px', width: '100%', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-muted)' }}>
          <span>{t('quiz.question')} {currentQuestion + 1}/5</span>
          <span style={{ color: timeLeft <= 3 ? 'var(--danger)' : 'var(--primary)', fontWeight: 'bold', fontSize: '1.2rem' }}>⏳ {timeLeft} {i18n.language === 'en' ? 'sec' : 'sn'}</span>
          <span>{i18n.language === 'en' ? 'Score' : 'Skor'}: {score}</span>
        </div>
        
        {category === 'year' && <h3 style={{ marginBottom: '1rem' }}>{movie.title}</h3>}
        {category === 'actor' && <h3 style={{ marginBottom: '1rem', color: 'var(--primary)', fontSize: '2rem' }}>{movie.actorName}</h3>}

        <div style={{ overflow: 'hidden', borderRadius: '12px', marginBottom: '2rem', background: '#000', display: 'flex', justifyContent: 'center' }}>
          {category === 'actor' ? (
            <img 
              src={`https://image.tmdb.org/t/p/w500${movie.actorImage}`} 
              alt={movie.actorName} 
              style={{ height: '400px', objectFit: 'cover', borderRadius: '12px' }}
            />
          ) : (
            <img 
              src={`https://image.tmdb.org/t/p/w780${category === 'scene' ? movie.backdrop_path : movie.poster_path}`} 
              alt="Quiz" 
              style={{ 
                width: '100%', 
                height: '400px', 
                objectFit: 'cover', 
                transform: category === 'scene' ? 'scale(1.4)' : 'none',
                filter: category === 'scene' ? 'grayscale(20%) contrast(120%)' : 'none',
                transition: 'transform 10s linear'
              }}
            />
          )}
        </div>

        <h3 style={{ marginBottom: '1.5rem' }}>
          {category === 'scene' ? (i18n.language === 'en' ? 'Which movie is this scene from?' : 'Bu sahne hangi filme ait?') : category === 'actor' ? (i18n.language === 'en' ? 'Which movie did this actor play in?' : 'Bu oyuncu hangisinde OYNAMIŞTIR?') : (i18n.language === 'en' ? 'What year did this movie come out?' : 'Bu film hangi yıl çıktı?')}
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          {options.map((opt, index) => (
            <button 
              key={index} 
              className="btn btn-secondary" 
              style={{ padding: '1rem', fontSize: '1.1rem' }}
              onClick={() => handleAnswer(opt)}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
