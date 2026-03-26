import React from 'react';
import { useGameContext } from '../context/GameContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Flame, Target } from 'lucide-react';

const Leaderboard = () => {
    const { state } = useGameContext();
    const { teams } = state;

    // Sort teams by points descending
    const sortedTeams = [...teams].sort((a, b) => b.points - a.points);

    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto' }}>
            <AnimatePresence>
                {sortedTeams.map((team, index) => (
                    <motion.div
                        key={team.id}
                        layout
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        style={{
                            padding: '1rem',
                            borderRadius: 'var(--radius-md)',
                            background: 'rgba(0,0,0,0.3)',
                            borderLeft: `4px solid ${team.color}`,
                            display: 'flex',
                            flexDirection: 'column',
                            position: 'relative',
                            overflow: 'hidden'
                        }}
                    >
                        {/* Rank badge */}
                        <div style={{ position: 'absolute', top: 0, right: 0, background: index === 0 ? 'var(--color-warning)' : 'rgba(255,255,255,0.1)', color: index === 0 ? '#000' : '#fff', padding: '0.25rem 0.5rem', borderBottomLeftRadius: 'var(--radius-md)', fontSize: '0.75rem', fontWeight: 'bold' }}>
                            {index === 0 ? <Trophy size={14} style={{ display: 'inline', marginBottom: '-2px' }} /> : `#${index + 1}`}
                        </div>

                        <h3 style={{ fontSize: '1.1rem', margin: 0, color: team.color, textShadow: `0 0 10px ${team.color}40` }}>
                            {team.name}
                        </h3>

                        <div style={{ fontSize: '2rem', fontWeight: '800', fontFamily: 'var(--font-family-heading)', lineHeight: '1' }}>
                            {team.points} <span style={{ fontSize: '1rem', color: 'var(--color-text-secondary)', fontWeight: 'normal' }}>pts</span>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                <Target size={14} /> {team.correct} / {team.incorrect}
                            </span>
                            {team.streak >= 3 && (
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: 'var(--color-warning)' }}>
                                    <Flame size={14} fill="currentColor" /> Racha {team.streak}
                                </span>
                            )}
                        </div>

                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};

export default Leaderboard;
