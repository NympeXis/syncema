import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Leaderboard() {
  const [scores, setScores] = useState([]);
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/leaderboard`);
        setScores(response.data);
      } catch (error) {
        console.error('Leaderboard error:', error);
      }
    };
    fetchLeaderboard();
  }, []);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
      <div className="glass-panel" style={{ padding: '3rem', maxWidth: '600px', width: '100%' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          <Trophy color="var(--primary)" /> {t('leaderboard.title')}
        </h2>
        
        {scores.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{t('leaderboard.empty')}</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                <th style={{ padding: '1rem' }}>#</th>
                <th style={{ padding: '1rem' }}>{t('leaderboard.col_user')}</th>
                <th style={{ padding: '1rem' }}>{t('leaderboard.col_cat')}</th>
                <th style={{ padding: '1rem' }}>{t('leaderboard.col_score')}</th>
              </tr>
            </thead>
            <tbody>
              {scores.map((score, index) => (
                <tr key={index} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem', fontWeight: 'bold', color: index < 3 ? 'var(--primary)' : 'inherit' }}>{index + 1}</td>
                  <td style={{ padding: '1rem' }}>{score.username}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{score.category || (i18n.language === 'en' ? 'Classic' : 'Klasik')}</td>
                  <td style={{ padding: '1rem', fontWeight: 'bold' }}>{score.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
