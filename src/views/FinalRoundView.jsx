import React, { useState } from 'react';
import { useGameContext } from '../context/GameContext';
import { motion } from 'framer-motion';

const FinalRoundView = () => {
    const { state, dispatch } = useGameContext();
    const { teams, gameConfig } = state;
    const finalQuestion = {
        categoria: "Pregunta Final",
        pregunta: "¿Qué tecnología desarrollada en 1989 cambió para siempre la forma en que compartimos información y cuyo creador es Tim Berners-Lee?",
        respuesta_correcta: "World Wide Web (WWW)",
        explicacion: "Tim Berners-Lee inventó la Web para facilitar el intercambio de información entre científicos en el CERN."
    };

    const [phase, setPhase] = useState('betting'); // 'betting', 'question', 'reveal', 'grading'
    const [bets, setBets] = useState(
        teams.reduce((acc, team) => ({ ...acc, [team.id]: 0 }), {})
    );

    const handleBetChange = (teamId, val) => {
        // Only allow max their current points (or 0 if negative)
        const team = teams.find(t => t.id === teamId);
        const max = Math.max(0, team.points);
        let bet = parseInt(val) || 0;
        if (bet > max) bet = max;
        if (bet < 0) bet = 0;

        setBets({ ...bets, [teamId]: bet });
    };

    const startGrading = () => {
        setPhase('grading');
    };

    const submitGrades = (teamResults) => {
        // teamResults is an object { [teamId]: isCorrect }
        // Dispatch action to update final scores
        dispatch({
            type: 'SUBMIT_FINAL_ANSWERS',
            payload: { bets, teamResults }
        });
        // Immediately transition to finished
        dispatch({ type: 'FINISH_GAME' });
    };

    const [teamResults, setTeamResults] = useState(
        teams.reduce((acc, team) => ({ ...acc, [team.id]: false }), {})
    );

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>

            {phase === 'betting' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel" style={{ padding: '2rem' }}>
                    <h1 className="text-gradient" style={{ textAlign: 'center', marginBottom: '2rem', fontSize: '2.5rem' }}>Ronda Final: Apuestas</h1>
                    <div style={{ textAlign: 'center', color: 'var(--color-warning)', fontSize: '1.25rem', marginBottom: '2rem', border: '1px solid var(--color-warning)', padding: '1rem', borderRadius: 'var(--radius-md)', background: 'rgba(245, 158, 11, 0.1)' }}>
                        Categoría: <strong>{finalQuestion.categoria}</strong>
                    </div>

                    <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
                        {teams.map(team => (
                            <div key={team.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: 'var(--radius-md)', borderLeft: `4px solid ${team.color}` }}>
                                <div>
                                    <div style={{ fontWeight: 'bold', fontSize: '1.25rem' }}>{team.name}</div>
                                    <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Puntos actuales: {team.points}</div>
                                </div>
                                {team.points <= 0 ? (
                                    <div style={{ color: 'var(--color-danger)' }}>Eliminado (0 pts)</div>
                                ) : (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <label>Apuesta:</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max={team.points}
                                            value={bets[team.id]}
                                            onChange={(e) => handleBetChange(team.id, e.target.value)}
                                            style={{ padding: '0.5rem', width: '100px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.5)', color: 'var(--color-warning)', fontWeight: 'bold', fontSize: '1.25rem', textAlign: 'right' }}
                                        />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <button onClick={() => setPhase('question')} className="btn btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.25rem' }}>Ver Pregunta Final</button>
                </motion.div>
            )}

            {phase === 'question' && (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                    <h2 style={{ color: 'var(--color-warning)', fontSize: '1.5rem', marginBottom: '2rem', textTransform: 'uppercase' }}>{finalQuestion.categoria}</h2>
                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold', lineHeight: '1.3', marginBottom: '3rem' }}>
                        {finalQuestion.pregunta}
                    </div>
                    <p style={{ color: 'var(--color-text-secondary)', marginBottom: '3rem' }}>Los equipos tienen 45 segundos para escribir su respuesta en secreto.</p>

                    <button onClick={() => setPhase('reveal')} className="btn btn-outline">Ver Respuesta Correcta</button>
                </motion.div>
            )}

            {phase === 'reveal' && (
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="glass-panel" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
                    <h2 style={{ color: 'var(--color-success)', fontSize: '1.5rem', marginBottom: '1rem' }}>Respuesta Correcta</h2>
                    <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem' }}>{finalQuestion.respuesta_correcta}</div>
                    <div style={{ color: 'var(--color-text-secondary)', fontStyle: 'italic', marginBottom: '3rem', maxWidth: '600px', margin: '0 auto' }}>{finalQuestion.explicacion}</div>

                    <button onClick={startGrading} className="btn btn-primary" style={{ marginTop: '2rem' }}>Calificar Equipos</button>
                </motion.div>
            )}

            {phase === 'grading' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel" style={{ padding: '2rem' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: '2rem', textAlign: 'center' }}>Verificación Final</h2>

                    <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
                        {teams.map(team => {
                            if (team.points <= 0) return null; // Eliminated
                            return (
                                <div key={team.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: 'var(--radius-md)', borderLeft: `4px solid ${team.color}` }}>
                                    <div>
                                        <div style={{ fontWeight: 'bold', fontSize: '1.25rem' }}>{team.name}</div>
                                        <div style={{ color: 'var(--color-warning)' }}>Apostó: {bets[team.id]}</div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '1rem' }}>
                                        <button
                                            onClick={() => setTeamResults({ ...teamResults, [team.id]: false })}
                                            className={`btn ${!teamResults[team.id] ? '' : 'btn-outline'}`}
                                            style={{ background: !teamResults[team.id] ? 'var(--color-danger)' : 'transparent', borderColor: 'var(--color-danger)' }}
                                        >
                                            Incorrecta
                                        </button>
                                        <button
                                            onClick={() => setTeamResults({ ...teamResults, [team.id]: true })}
                                            className={`btn ${teamResults[team.id] ? '' : 'btn-outline'}`}
                                            style={{ background: teamResults[team.id] ? 'var(--color-success)' : 'transparent', borderColor: 'var(--color-success)' }}
                                        >
                                            Correcta
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <button onClick={() => submitGrades(teamResults)} className="btn btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.25rem' }}>Ver Resultados y Podio</button>

                </motion.div>
            )}

        </div>
    );
};

export default FinalRoundView;
