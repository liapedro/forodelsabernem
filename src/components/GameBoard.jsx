import React from 'react';
import { useGameContext } from '../context/GameContext';
import { motion } from 'framer-motion';

const GameBoard = ({ onQuestionSelect }) => {
    const { state } = useGameContext();
    const { questions, boardState } = state;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '1rem' }}>

            {/* Categories Header */}
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${questions.length}, 1fr)`, gap: '1rem' }}>
                {questions.map((category) => (
                    <div key={category.id} style={{
                        background: 'rgba(14, 165, 233, 0.2)',
                        border: '1px solid var(--color-primary)',
                        padding: '1rem',
                        textAlign: 'center',
                        borderRadius: 'var(--radius-md)',
                        fontWeight: 'bold',
                        fontFamily: 'var(--font-family-heading)',
                        textTransform: 'uppercase',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 0 10px rgba(14, 165, 233, 0.2)'
                    }}>
                        {category.name}
                    </div>
                ))}
            </div>

            {/* Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${questions.length}, 1fr)`, gap: '1rem', flex: 1 }}>
                {questions[0]?.questions.map((_, rowIndex) => (
                    <React.Fragment key={rowIndex}>
                        {questions.map((category, catIndex) => {
                            const question = category.questions[rowIndex];
                            const qKey = `${catIndex}_${rowIndex}`;
                            const isAvailable = boardState[qKey] === 'available';

                            return (
                                <motion.button
                                    key={qKey}
                                    whileHover={isAvailable ? { scale: 1.05, boxShadow: '0 0 15px rgba(255,255,255,0.3)' } : {}}
                                    whileTap={isAvailable ? { scale: 0.95 } : {}}
                                    onClick={() => isAvailable && onQuestionSelect(question, category, qKey)}
                                    style={{
                                        background: isAvailable ? 'var(--color-bg-surface)' : 'rgba(0,0,0,0.5)',
                                        border: '1px solid',
                                        borderColor: isAvailable ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.05)',
                                        borderRadius: 'var(--radius-md)',
                                        color: isAvailable ? 'var(--color-warning)' : 'rgba(255,255,255,0.2)',
                                        fontSize: '2.5rem',
                                        fontWeight: '900',
                                        fontFamily: 'var(--font-family-heading)',
                                        cursor: isAvailable ? 'pointer' : 'not-allowed',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        textShadow: isAvailable ? '0 0 10px rgba(245, 158, 11, 0.5)' : 'none',
                                        transition: 'background 0.3s, border-color 0.3s'
                                    }}
                                    disabled={!isAvailable}
                                >
                                    ${question.value}
                                </motion.button>
                            );
                        })}
                    </React.Fragment>
                ))}
            </div>

        </div>
    );
};

export default GameBoard;
