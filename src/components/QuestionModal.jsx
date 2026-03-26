import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameContext } from '../context/GameContext';
import { Clock, Play, Pause, RotateCcw, X, AlertCircle } from 'lucide-react';

const QuestionModal = ({ question, category, qKey, onClose }) => {
    const { state, dispatch } = useGameContext();
    const { teams, gameConfig } = state;

    const [timeLeft, setTimeLeft] = useState(gameConfig.timePerQuestion);
    const [isRunning, setIsRunning] = useState(true);
    const [showAnswer, setShowAnswer] = useState(false);
    
    const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id || null);
    const [stealMode, setStealMode] = useState(false);
    const [failedTeams, setFailedTeams] = useState([]);
    const [eliminatedOptions, setEliminatedOptions] = useState([]);

    useEffect(() => {
        if (!isRunning || timeLeft <= 0) return;

        const timerId = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearInterval(timerId);
    }, [isRunning, timeLeft]);

    useEffect(() => {
        if (timeLeft === 0 && isRunning) {
            setIsRunning(false);
        }
    }, [timeLeft, isRunning]);

    const toggleTimer = () => setIsRunning(!isRunning);

    const resetTimer = () => {
        setIsRunning(true); 
        setTimeLeft(gameConfig.timePerQuestion);
    };

    const handleOptionSelect = (selectedOption) => {
        if (showAnswer) return;

        const isCorrect = selectedOption === question.respuesta_correcta;

        if (isCorrect) {
            dispatch({
                type: 'ANSWER_QUESTION',
                payload: {
                    teamId: selectedTeamId,
                    questionKey: qKey,
                    isCorrect: true,
                    isPass: false,
                    pointsChange: question.value,
                    keepOpen: false
                }
            });
            setShowAnswer(true);
            setTimeout(() => {
               onClose(); 
            }, 3000);
            
        } else {
            dispatch({
                type: 'ANSWER_QUESTION',
                payload: {
                    teamId: selectedTeamId,
                    questionKey: qKey,
                    isCorrect: false,
                    isPass: false,
                    pointsChange: gameConfig.allowNegative ? -question.value : 0,
                    keepOpen: true
                }
            });
            
            setFailedTeams(prev => [...prev, selectedTeamId]);
            setEliminatedOptions(prev => [...prev, selectedOption]);
            setStealMode(true);
            resetTimer();

            const nextAvailableTeam = teams.find(t => t.id !== selectedTeamId && !failedTeams.includes(t.id));
            if (nextAvailableTeam) {
                setSelectedTeamId(nextAvailableTeam.id);
            } else {
                 handlePass();
            }
        }
    };

    const handlePass = () => {
        dispatch({
            type: 'ANSWER_QUESTION',
            payload: {
                teamId: selectedTeamId, 
                questionKey: qKey,
                isCorrect: false,
                isPass: true,
                pointsChange: 0,
                keepOpen: false
            }
        });
        onClose();
    };

    const isTimeUp = timeLeft === 0;
    const progressPercent = (timeLeft / gameConfig.timePerQuestion) * 100;
    
    // Filter teams that haven't failed this question yet (for logic, not necessarily for UI display)
    const availableTeams = teams.filter(t => !failedTeams.includes(t.id));

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(5px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, padding: '2rem'
        }}>
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 50 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 50 }}
                style={{
                    background: stealMode ? 'linear-gradient(to bottom, #1e1b4b, var(--color-bg-base))' : 'var(--color-bg-base)',
                    border: `1px solid ${stealMode ? 'var(--color-danger)' : 'var(--color-primary)'}`,
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: stealMode ? '0 0 40px rgba(239, 68, 68, 0.3)' : '0 0 40px rgba(14, 165, 233, 0.3)',
                    width: '100%', maxWidth: '900px',
                    display: 'flex', flexDirection: 'column',
                    overflow: 'hidden',
                    transition: 'all 0.3s ease'
                }}
            >
                {/* Header Section */}
                <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ color: stealMode ? 'var(--color-danger)' : 'var(--color-primary)', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>
                            {category.name} {stealMode && ' - ¡OPORTUNIDAD DE ROBO!'}
                        </div>
                        <div style={{ color: 'var(--color-warning)', fontSize: '2rem', fontWeight: '900', fontFamily: 'var(--font-family-heading)', lineHeight: '1', textShadow: '0 0 10px rgba(245, 158, 11, 0.5)' }}>${question.value}</div>
                    </div>
                    <button onClick={onClose} style={{ color: 'var(--color-text-secondary)', padding: '0.5rem' }}><X size={24} /></button>
                </div>

                {/* Team Selector Section (Moved to the top) */}
                <div style={{ 
                    padding: '1.5rem 2rem 0', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center',
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    paddingBottom: '1.5rem'
                }}>
                    <span style={{ 
                        color: stealMode ? 'var(--color-danger)' : 'var(--color-text-secondary)', 
                        fontSize: '1rem', 
                        fontWeight: 'bold', 
                        marginBottom: '1rem',
                        textTransform: 'uppercase',
                        letterSpacing: '1px'
                    }}>
                        {stealMode ? 'Selecciona al equipo que robará:' : 'Turmo del equipo:'}
                    </span>
                    
                    <div style={{ 
                        display: 'flex', 
                        flexWrap: 'wrap', 
                        gap: '1rem', 
                        justifyContent: 'center' 
                    }}>
                        {teams.map(t => {
                            const isFailed = failedTeams.includes(t.id);
                            const isSelected = selectedTeamId === t.id;
                            
                            // Determine styles based on state
                            let bgColor = 'rgba(255,255,255,0.05)';
                            let borderColor = 'rgba(255,255,255,0.1)';
                            let textColor = 'var(--color-text-secondary)';
                            let opacity = 1;
                            let transform = 'scale(1)';
                            let boxShadow = 'none';

                            if (isFailed) {
                                // Team already tried and failed
                                bgColor = 'rgba(239, 68, 68, 0.1)';
                                borderColor = 'rgba(239, 68, 68, 0.3)';
                                textColor = 'rgba(239, 68, 68, 0.5)';
                                opacity = 0.5;
                            } else if (isSelected) {
                                // Active team
                                bgColor = stealMode ? 'rgba(239, 68, 68, 0.2)' : 'rgba(14, 165, 233, 0.2)';
                                borderColor = stealMode ? 'var(--color-danger)' : 'var(--color-primary)';
                                textColor = 'white';
                                transform = 'scale(1.05)';
                                boxShadow = stealMode ? '0 0 15px rgba(239, 68, 68, 0.5)' : '0 0 15px rgba(14, 165, 233, 0.5)';
                            } else {
                                // Available team (can be selected)
                                textColor = 'white';
                            }

                            return (
                                <button
                                    key={t.id}
                                    onClick={() => !isFailed && setSelectedTeamId(t.id)}
                                    disabled={isFailed || showAnswer} // Disable clicking if they failed or answer is shown
                                    style={{
                                        padding: '0.75rem 1.5rem',
                                        borderRadius: '999px',
                                        background: bgColor,
                                        border: `2px solid ${borderColor}`,
                                        color: textColor,
                                        fontSize: '1.1rem',
                                        fontWeight: isSelected ? 'bold' : 'normal',
                                        cursor: (isFailed || showAnswer) ? 'not-allowed' : 'pointer',
                                        transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                                        opacity,
                                        transform,
                                        boxShadow
                                    }}
                                >
                                    {t.name}
                                </button>
                            );
                        })}
                    </div>
                    {stealMode && availableTeams.length === 0 && (
                        <div style={{color: 'var(--color-danger)', marginTop: '1rem', fontStyle: 'italic'}}>Ningún equipo restante para robar</div>
                    )}
                </div>


                {/* Question Content */}
                <div style={{ padding: '2rem', textAlign: 'center', minHeight: '250px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    
                    {stealMode && !showAnswer && (
                        <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} style={{color: 'var(--color-danger)', marginBottom: '1rem', display: 'flex', alignItems:'center', justifyContent: 'center', gap:'0.5rem', fontWeight: 'bold', fontSize: '1.2rem'}}>
                            <AlertCircle size={24} /> ¡Respuesta Incorrecta!
                        </motion.div>
                    )}

                    {question.contexto && ( <p style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--color-text-secondary)', fontStyle: 'italic', lineHeight: '1.6', textAlign: 'justify' }}> {question.contexto} </p> )} <h2 style={{ fontSize: '2.5rem', marginBottom: '2rem', lineHeight: '1.3' }}>{question.pregunta}</h2>

                    {(!showAnswer) && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                            {(question.opciones || [question.respuesta_correcta]).map((op, idx) => {
                                const isEliminated = eliminatedOptions.includes(op);
                                return (
                                    <button 
                                        key={idx} 
                                        onClick={() => handleOptionSelect(op)}
                                        disabled={isEliminated || isTimeUp || availableTeams.length === 0 || selectedTeamId === null}
                                        style={{ 
                                            background: isEliminated ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255,255,255,0.05)', 
                                            padding: '1.5rem 1rem', 
                                            borderRadius: 'var(--radius-md)', 
                                            fontSize: '1.25rem', 
                                            border: `1px solid ${isEliminated ? 'var(--color-danger)' : 'rgba(255,255,255,0.2)'}`,
                                            color: isEliminated ? 'var(--color-text-secondary)' : 'white',
                                            cursor: (isEliminated || isTimeUp || availableTeams.length === 0 || selectedTeamId === null) ? 'not-allowed' : 'pointer',
                                            transition: 'all 0.2s ease',
                                            opacity: isEliminated ? 0.5 : 1,
                                            textAlign: 'left',
                                            display: 'flex', alignItems: 'center'
                                        }}
                                        className={(!isEliminated && !isTimeUp && availableTeams.length > 0 && selectedTeamId !== null) ? "hover-scale" : ""}
                                    >
                                        <span style={{ color: isEliminated ? 'var(--color-danger)' : 'var(--color-primary)', marginRight: '1rem', fontWeight: 'bold', fontSize: '1.5rem' }}>{String.fromCharCode(65 + idx)})</span> {op}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {showAnswer && (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '2rem' }}>
                            <div style={{ color: 'var(--color-success)', fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Respuesta Correcta:</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem' }}>{question.respuesta_correcta}</div>
                            <div style={{ color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>{question.explicacion}</div>
                        </motion.div>
                    )}
                </div>

                {/* Controls Section */}
                <div style={{ padding: '1.5rem', background: 'var(--color-bg-surface)', borderTop: '1px solid rgba(255,255,255,0.1)' }}>

                    {/* Timer Bar */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: isTimeUp ? 'var(--color-danger)' : 'white', fontWeight: 'bold' }}>
                                <Clock size={16} /> {isTimeUp ? '¡TIEMPO AGOTADO!' : `${timeLeft}s`}
                            </span>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button onClick={toggleTimer} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}>
                                    {isRunning ? <Pause size={14} /> : <Play size={14} />} {isRunning ? 'Pausar' : 'Reanudar'}
                                </button>
                                <button onClick={resetTimer} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}><RotateCcw size={14} /> Reiniciar</button>
                            </div>
                        </div>
                        <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                            <motion.div
                                initial={false}
                                animate={{ width: `${progressPercent}%`, backgroundColor: isTimeUp ? 'var(--color-danger)' : (progressPercent < 25 ? 'var(--color-warning)' : 'var(--color-primary)') }}
                                style={{ height: '100%' }}
                                transition={{ duration: 1, ease: "linear" }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', justifyContent: 'flex-end' }}>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            {!showAnswer ? (
                                <>
                                    <button onClick={handlePass} className="btn btn-outline" style={{ color: 'var(--color-text-secondary)', borderColor: 'var(--color-text-secondary)' }}>Terminar Jugada (Nadie responde)</button>
                                </>
                            ) : (
                                <button onClick={onClose} className="btn" style={{ background: 'var(--color-primary)' }}>Continuar</button>
                            )}
                        </div>
                    </div>

                </div>
            </motion.div>
            
            {/* Global style specifically for modal hover effect */}
            <style>
                {`
                    .hover-scale:hover {
                        transform: scale(1.02);
                        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                        background: rgba(255,255,255,0.1) !important;
                        border-color: var(--color-primary) !important;
                    }
                `}
            </style>
        </div>
    );
};

export default QuestionModal;
