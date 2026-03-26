import React, { createContext, useReducer, useEffect, useContext } from 'react';
import defaultQuestions from '../assets/questions.json';

const initialState = {
    gameState: 'setup',
    gameConfig: {
        title: 'Jeopardy Classroom',
        subject: '',
        timePerQuestion: 30,
        allowNegative: false,
        useStreaks: true,
        usePowerUps: true,
    },
    teams: [],
    questions: [],
    boardState: {},
    gameLog: [],
    activeTeamId: null,
};

function gameReducer(state, action) {
    switch (action.type) {
        case 'GO_TO_ADMIN':
            return { ...state, gameState: 'admin' };
        case 'RETURN_FROM_ADMIN': {
            if (action.payload) {
                // If they saved new questions
                return { ...state, gameState: 'setup', questions: action.payload };
            }
            return { ...state, gameState: 'setup' };
        }
        case 'SETUP_GAME': {
            const questionsData = action.payload.customQuestions || state.questions.length ? state.questions : defaultQuestions;
            const initialBoardState = {};
            questionsData.forEach((cat, cIdx) => {
                cat.questions.forEach((q, qIdx) => {
                    initialBoardState[`${cIdx}_${qIdx}`] = 'available';
                });
            });

            return {
                ...state,
                gameConfig: action.payload.config,
                teams: action.payload.teams,
                questions: questionsData,
                boardState: initialBoardState,
            };
        }
        case 'START_GAME':
            return { ...state, gameState: 'playing' };

        case 'GO_FINAL_ROUND':
            return { ...state, gameState: 'final_round' };

        case 'ANSWER_QUESTION': {
            const { teamId, questionKey, isCorrect, pointsChange, isPass } = action.payload;
            const newBoardState = { ...state.boardState };
            if (!action.payload.keepOpen) {
                newBoardState[questionKey] = 'answered';
            }

            if (isPass) {
                return {
                    ...state,
                    boardState: newBoardState,
                    gameLog: [...state.gameLog, { time: new Date().toISOString(), type: 'PASS', questionKey }]
                };
            }

            const newTeams = state.teams.map(team => {
                if (team.id === teamId) {
                    let newPoints = team.points + pointsChange;
                    let newStreak = isCorrect ? team.streak + 1 : 0;
                    let newCorrect = team.correct + (isCorrect ? 1 : 0);
                    let newIncorrect = team.incorrect + (!isCorrect ? 1 : 0);

                    if (state.gameConfig.useStreaks && newStreak === 3) {
                        newPoints += Math.floor(pointsChange * 0.1);
                    }
                    return { ...team, points: newPoints, streak: newStreak, correct: newCorrect, incorrect: newIncorrect };
                }
                return team;
            });

            return {
                ...state,
                teams: newTeams,
                boardState: newBoardState,
                gameLog: [...state.gameLog, { time: new Date().toISOString(), type: isCorrect ? 'CORRECT' : 'INCORRECT', teamId, questionKey, pointsChange }]
            };
        }

        case 'SUBMIT_FINAL_ANSWERS': {
            const { bets, teamResults } = action.payload;
            const newTeams = state.teams.map(team => {
                if (team.points <= 0) return team;
                const bet = bets[team.id] || 0;
                const isCorrect = teamResults[team.id];
                const newPoints = team.points + (isCorrect ? bet : -bet);
                return {
                    ...team,
                    points: newPoints,
                    correct: team.correct + (isCorrect ? 1 : 0),
                    incorrect: team.incorrect + (!isCorrect ? 1 : 0)
                };
            });
            return { ...state, teams: newTeams };
        }

        case 'FINISH_GAME':
            return { ...state, gameState: 'finished' };

        case 'RESET_GAME':
            return { ...initialState, gameState: 'setup' };

        default:
            return state;
    }
}

export const GameContext = createContext();

export const GameProvider = ({ children }) => {
    const [state, dispatch] = useReducer(gameReducer, initialState, (initial) => {
        try {
            const stored = localStorage.getItem('jeopardyGameState');
            if (stored) {
                const parsed = JSON.parse(stored);
                if (parsed.questions) {
                    let needsHeal = false;
                    for (const cat of parsed.questions) {
                        for (const q of cat.questions) {
                            if (!q.opciones || q.opciones.length < 4) {
                                needsHeal = true;
                                break;
                            }
                        }
                    }
                    if (needsHeal) parsed.questions = defaultQuestions;
                }
                return parsed;
            }
        } catch (e) { console.error('Error loading game state', e); }
        return initial;
    });

    useEffect(() => {
        localStorage.setItem('jeopardyGameState', JSON.stringify(state));
    }, [state]);

    const value = { state, dispatch };

    return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGameContext = () => {
    const context = useContext(GameContext);
    if (!context) return null;
    return context;
};
