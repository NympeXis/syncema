import React, { useState, useEffect, useContext, useRef } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import { Heart, X, MessageCircle, Play, Mic, MicOff } from 'lucide-react';
import TrailerModal from '../components/TrailerModal';
import { AuthContext } from '../AuthContext';
import Confetti from 'react-confetti';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

const socket = io(import.meta.env.VITE_SERVER_URL || 'http://localhost:5000');

export default function WatchParty() {
  const [roomCode, setRoomCode] = useState('');
  const [joined, setJoined] = useState(false);
  const [movies, setMovies] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [match, setMatch] = useState(null);
  const [activeTrailerId, setActiveTrailerId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [roomUsersCount, setRoomUsersCount] = useState(1);
  const { user } = useContext(AuthContext);

  const [micEnabled, setMicEnabled] = useState(false);
  const localStream = useRef(null);
  const peers = useRef({});
  const { t, i18n } = useTranslation();

  const [matchFound, setMatchFound] = useState(false);
  const [matchedMovie, setMatchedMovie] = useState(null);

  const username = user?.username || `${t('home.guest')}_${Math.floor(Math.random() * 1000)}`;

  const joinRoom = () => {
    if (roomCode.trim() !== '') {
      socket.emit('join_room', roomCode);
      setJoined(true);
    }
  };

  const fetchRandomMovies = async (pageNumber) => {
    try {
      const apiKey = import.meta.env.VITE_TMDB_API_KEY;
      const response = await axios.get(`https://api.themoviedb.org/3/discover/movie`, {
        params: { 
            api_key: apiKey, 
            language: i18n.language === 'en' ? 'en-US' : 'tr-TR', 
            sort_by: 'popularity.desc',
            'vote_count.gte': 1000,
            with_original_language: 'en',
            page: pageNumber || 1 
        }
      });
      setMovies(response.data.results);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    socket.on('room_settings', (data) => {
       fetchRandomMovies(data.page);
    });

    socket.on('match_notification', (data) => {
      setMatch(data.movieTitle);
    });

    socket.on('room_info', (data) => {
      setRoomUsersCount(data.userCount);
    });

    socket.on('receive_message', (data) => {
      setMessages((prev) => [...prev, data]);
    });

    socket.on('user_joined', (data) => {
      setMessages(prev => [...prev, { sender: 'Sistem', message: data.message, isSystem: true }]);
    });

    socket.on('match_found', async (data) => {
      setMatchFound(true);
      try {
        const apiKey = import.meta.env.VITE_TMDB_API_KEY;
        const res = await axios.get(`https://api.themoviedb.org/3/movie/${data.movieId}`, {
          params: { api_key: apiKey, language: i18n.language === 'en' ? 'en-US' : 'tr-TR' }
        });
        setMatchedMovie(res.data);
      } catch(e) { console.error(e); }
    });

    return () => {
      socket.off('room_settings');
      socket.off('room_info');
      socket.off('receive_message');
      socket.off('user_joined');
      socket.off('match_found');
    };
  }, []);

  useEffect(() => {
    if (!joined) return;

    const createPeerConnection = (partnerId) => {
      const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
      peers.current[partnerId] = pc;

      if (localStream.current) {
        localStream.current.getTracks().forEach(t => pc.addTrack(t, localStream.current));
      }

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit('webrtc_ice_candidate', { roomCode, candidate: event.candidate, targetId: partnerId });
        }
      };

      pc.ontrack = (event) => {
        const audio = new Audio();
        audio.srcObject = event.streams[0];
        audio.autoplay = true;
      };

      return pc;
    };

    const handleReady = async (data) => {
      if (data.senderId === socket.id) return;
      if (!micEnabled) return; 
      const pc = createPeerConnection(data.senderId);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit('webrtc_offer', { roomCode, sdp: offer, targetId: data.senderId });
    };

    const handleOffer = async (data) => {
      if (data.targetId !== socket.id) return;
      if (!micEnabled) return;
      const pc = createPeerConnection(data.senderId);
      await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('webrtc_answer', { roomCode, sdp: answer, targetId: data.senderId });
    };

    const handleAnswer = async (data) => {
      if (data.targetId !== socket.id) return;
      const pc = peers.current[data.senderId];
      if (pc) await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
    };

    const handleIce = async (data) => {
      if (data.targetId !== socket.id) return;
      const pc = peers.current[data.senderId];
      if (pc) await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
    };

    socket.on('webrtc_ready', handleReady);
    socket.on('webrtc_offer', handleOffer);
    socket.on('webrtc_answer', handleAnswer);
    socket.on('webrtc_ice_candidate', handleIce);

    return () => {
      socket.off('webrtc_ready', handleReady);
      socket.off('webrtc_offer', handleOffer);
      socket.off('webrtc_answer', handleAnswer);
      socket.off('webrtc_ice_candidate', handleIce);
    };
  }, [joined, roomCode, micEnabled]);

  const initWebRTC = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStream.current = stream;
      setMicEnabled(true);
      socket.emit('webrtc_ready', { roomCode });
    } catch (err) {
      toast.error(t('party.mic_error'));
    }
  };

  const stopWebRTC = () => {
    if (localStream.current) {
      localStream.current.getTracks().forEach(t => t.stop());
      localStream.current = null;
    }
    setMicEnabled(false);
    Object.values(peers.current).forEach(pc => pc.close());
    peers.current = {};
  };

  const toggleMic = () => {
    if (micEnabled) stopWebRTC();
    else initWebRTC();
  };

  const handleSwipe = (liked) => {
    if (movies.length === 0) return;
    const currentMovie = movies[currentIndex];
    
    socket.emit('swipe_movie', { 
      roomCode, 
      movieId: currentMovie.id, 
      movieTitle: currentMovie.title,
      liked 
    });

    if (currentIndex < movies.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const addMatchToWatchlist = async () => {
    if (user && matchedMovie) {
      try {
        await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/watchlist`, {
          username: user.username,
          movieId: matchedMovie.id,
          title: matchedMovie.title,
          posterPath: matchedMovie.poster_path,
          type: 'watchlater'
        });
        toast.success(t('party.match_added'));
      } catch (e) {
        console.error(e);
      }
    }
    setMatchFound(false);
    setMatchedMovie(null);
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;
    const msgData = { roomCode, message: newMessage, sender: username };
    socket.emit('send_message', msgData);
    setNewMessage('');
  };

  if (!joined) {
    return (
      <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="glass-panel" style={{ padding: '3rem', maxWidth: '500px', width: '100%', textAlign: 'center' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>{t('party.join_title')}</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{t('party.join_desc')}</p>
          <input 
            type="text" 
            className="input-field" 
            placeholder={t('party.join_placeholder')} 
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value)}
            style={{ marginBottom: '1.5rem' }}
          />
          <button className="btn btn-primary" style={{ width: '100%' }} onClick={joinRoom}>{t('party.join_btn')}</button>
        </div>
      </div>
    );
  }

  const currentMovie = movies[currentIndex];

  return (
    <div className="animate-fade-in watch-party-container" style={{ display: 'flex', gap: '2rem', height: 'calc(100vh - 150px)' }}>
      
      {/* Left: Swipe Area */}
      <div style={{ flex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', maxWidth: '400px', marginBottom: '1rem' }}>
          <h2>{t('party.room')}: {roomCode}</h2>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button 
              onClick={toggleMic}
              className={`btn ${micEnabled ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.5rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              title={t('party.voice_chat')}
            >
              {micEnabled ? <Mic size={20} /> : <MicOff size={20} />}
            </button>
            <span style={{ background: 'var(--glass-bg)', padding: '0.5rem 1rem', borderRadius: '20px' }}>👥 {roomUsersCount} {t('party.people')}</span>
          </div>
        </div>

        {matchFound && matchedMovie ? (
          <div className="glass-panel animate-fade-in" style={{ padding: '2rem', textAlign: 'center', width: '100%', maxWidth: '400px', position: 'relative', zIndex: 10 }}>
            <Confetti width={window.innerWidth} height={window.innerHeight} recycle={false} numberOfPieces={500} />
            <h2 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>{t('party.match_title')}</h2>
            <img 
              src={`https://image.tmdb.org/t/p/w500${matchedMovie.poster_path}`} 
              alt={matchedMovie.title} 
              style={{ width: '100%', borderRadius: '12px', marginBottom: '1rem', height: '400px', objectFit: 'cover' }}
            />
            <h3>{matchedMovie.title}</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{t('party.match_desc')}</p>
            <button className="btn btn-primary" style={{ width: '100%', marginBottom: '0.5rem' }} onClick={addMatchToWatchlist}>
              {t('party.match_add')}
            </button>
            <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => { setMatchFound(false); setMatchedMovie(null); }}>
              {t('party.match_continue')}
            </button>
          </div>
        ) : movies.length > 0 ? (
          <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', flex: 1, overflow: 'hidden', position: 'relative' }}>
            <img 
              src={`https://image.tmdb.org/t/p/w500${currentMovie.poster_path}`} 
              alt={currentMovie.title} 
              className="watch-party-poster"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '2rem 1.5rem', background: 'linear-gradient(transparent, rgba(0,0,0,0.9))' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <h3 style={{ fontSize: '1.5rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{currentMovie.title}</h3>
                <button onClick={() => setActiveTrailerId(currentMovie.id)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><Play size={24} /></button>
              </div>
              <p style={{ color: '#ccc', fontSize: '0.9rem', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {currentMovie.overview}
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem' }}>
                <button 
                  onClick={() => handleSwipe(false)}
                  className="btn" 
                  style={{ borderRadius: '50%', width: '60px', height: '60px', background: 'rgba(239, 68, 68, 0.2)', color: 'var(--danger)', border: '2px solid var(--danger)', padding: 0 }}
                >
                  <X size={32} />
                </button>
                <button 
                  onClick={() => handleSwipe(true)}
                  className="btn" 
                  style={{ borderRadius: '50%', width: '60px', height: '60px', background: 'rgba(16, 185, 129, 0.2)', color: 'var(--success)', border: '2px solid var(--success)', padding: 0 }}
                >
                  <Heart size={32} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <p>{t('party.loading')}</p>
        )}
      </div>

      {/* Right: Chat Area */}
      <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
        <h3 style={{ padding: '1rem', borderBottom: '1px solid var(--glass-border)' }}>{t('party.chat_title')}</h3>
        
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {messages.map((msg, idx) => (
            <div key={idx} style={{ 
              alignSelf: msg.sender === username ? 'flex-end' : (msg.isSystem ? 'center' : 'flex-start'),
              background: msg.sender === username ? 'var(--primary)' : (msg.isSystem ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)'),
              padding: msg.isSystem ? '0.2rem 0.5rem' : '0.8rem 1rem',
              borderRadius: msg.isSystem ? '4px' : '12px',
              maxWidth: '80%',
              fontSize: msg.isSystem ? '0.8rem' : '1rem',
              color: msg.isSystem ? 'var(--text-muted)' : '#fff'
            }}>
              {!msg.isSystem && <div style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '0.2rem' }}>{msg.sender}</div>}
              <div>{msg.message}</div>
            </div>
          ))}
        </div>

        <form onSubmit={sendMessage} style={{ padding: '1rem', borderTop: '1px solid var(--glass-border)', display: 'flex', gap: '0.5rem' }}>
          <input 
            type="text" 
            className="input-field" 
            placeholder={t('party.chat_placeholder')}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">{t('party.chat_send')}</button>
        </form>
      </div>

      {activeTrailerId && <TrailerModal movieId={activeTrailerId} onClose={() => setActiveTrailerId(null)} />}
    </div>
  );
}
