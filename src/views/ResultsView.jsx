import React, { useState } from 'react';
import { useGameContext } from '../context/GameContext';
import { motion } from 'framer-motion';
import { Award } from 'lucide-react';

const ResultsView = () => {
    const { state, dispatch } = useGameContext();
    const { teams } = state;

    const sortedTeams = [...teams].sort((a, b) => b.points - a.points);
    const winner = sortedTeams[0];

    // Insignias (Badges) calculation
    const getBadges = () => {
        let badges = [];
        if (!winner) return badges;

        badges.push({ teamId: winner.id, title: '🏆 Mayor Puntaje', desc: 'El ganador absoluto' });

        // Mejor Racha
        let bestStreakTeam = teams.reduce((max, team) => team.streak > max.streak ? team : max, teams[0]);
        if (bestStreakTeam && bestStreakTeam.streak > 0) {
            badges.push({ teamId: bestStreakTeam.id, title: '🔥 Mejor Racha', desc: `${bestStreakTeam.streak} aciertos seguidos` });
        }

        // Precise
        let bestAccuracyTeam = teams.reduce((max, team) => (team.correct - team.incorrect) > (max.correct - max.incorrect) ? team : max, teams[0]);
        if (bestAccuracyTeam && bestAccuracyTeam.correct > 0) {
            badges.push({ teamId: bestAccuracyTeam.id, title: '🎯 El Preciso', desc: 'Mejor ratio de aciertos' });
        }

        return badges;
    };

    const badges = getBadges();

    return (
        <div style={{ minHeight: '100vh', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>

            <motion.h1
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: 'spring' }}
                className="text-gradient"
                style={{ fontSize: '4rem', marginBottom: '1rem', textAlign: 'center' }}
            >
                ¡Partida Finalizada!
            </motion.h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 400px) 1fr', gap: '2rem', width: '100%', maxWidth: '1000px', marginTop: '2rem' }}>

                {/* Podium */}
                <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <h2 style={{ fontSize: '1.5rem', textAlign: 'center', marginBottom: '1rem' }}>Podio Final</h2>
                    {sortedTeams.slice(0, 3).map((team, index) => (
                        <motion.div
                            key={team.id}
                            initial={{ x: -50, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: index * 0.2 }}
                            style={{
                                background: index === 0 ? 'var(--color-warning)' : 'rgba(255,255,255,0.05)',
                                color: index === 0 ? '#000' : '#fff',
                                padding: '1rem',
                                borderRadius: 'var(--radius-md)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                boxShadow: index === 0 ? '0 0 20px rgba(245, 158, 11, 0.4)' : 'none'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>#{index + 1}</span>
                                <span style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{team.name}</span>
                            </div>
                            <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{team.points}</span>
                        </motion.div>
                    ))}
                </div>

                {/* Badges */}
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h2 style={{ fontSize: '1.5rem', textAlign: 'center', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                        <Award size={24} color="var(--color-primary)" /> Insignias Destacadas
                    </h2>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        {badges.map((badge, idx) => {
                            const team = teams.find(t => t.id === badge.teamId);
                            return (
                                <motion.div
                                    key={idx}
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: 0.5 + (idx * 0.1) }}
                                    style={{
                                        background: 'rgba(0,0,0,0.3)',
                                        border: `1px solid ${team.color}`,
                                        padding: '1rem',
                                        borderRadius: 'var(--radius-md)',
                                        textAlign: 'center'
                                    }}
                                >
                                    <div style={{ color: team.color, fontWeight: 'bold', marginBottom: '0.5rem', fontSize: '1.1rem' }}>{badge.title}</div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '0.2rem' }}>{team.name}</div>
                                    <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem' }}>{badge.desc}</div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

            </div>

            <button
                onClick={() => dispatch({ type: 'RESET_GAME' })}
                className="btn btn-primary"
                style={{ marginTop: '3rem', padding: '1rem 3rem', fontSize: '1.25rem' }}
            >
                Nueva Partida
            </button>

        </div>
    );
};

export default ResultsView;
