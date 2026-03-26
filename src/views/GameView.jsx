import React, { useState } from 'react';
import Layout from '../components/Layout';
import GameBoard from '../components/GameBoard';
import QuestionModal from '../components/QuestionModal';
import { useGameContext } from '../context/GameContext';
import { AnimatePresence } from 'framer-motion';

const GameView = () => {
    const { state } = useGameContext();
    const [activeQuestion, setActiveQuestion] = useState(null);

    const handleQuestionSelect = (question, category, qKey) => {
        setActiveQuestion({ question, category, qKey });
    };

    const handleModalClose = () => {
        setActiveQuestion(null);
    };

    return (
        <Layout>
            <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 className="text-gradient" style={{ fontSize: '2.5rem', margin: 0 }}>{state.gameConfig.title || 'Jeopardy Classroom'}</h1>
                {state.gameConfig.subject && (
                    <div style={{ background: 'rgba(255,255,255,0.1)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-pill)', color: 'var(--color-text-secondary)', fontWeight: 'bold' }}>
                        {state.gameConfig.subject}
                    </div>
                )}
            </div>

            <GameBoard onQuestionSelect={handleQuestionSelect} />

            <AnimatePresence>
                {activeQuestion && (
                    <QuestionModal
                        question={activeQuestion.question}
                        category={activeQuestion.category}
                        qKey={activeQuestion.qKey}
                        onClose={handleModalClose}
                    />
                )}
            </AnimatePresence>
        </Layout>
    );
};

export default GameView;
