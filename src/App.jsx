import React from 'react';
import SetupView from './views/SetupView';
import GameView from './views/GameView';
import AdminPanel from './views/AdminPanel';
import FinalRoundView from './views/FinalRoundView';
import ResultsView from './views/ResultsView';
import { GameProvider, useGameContext } from './context/GameContext';
import ContextMenuGuard from './components/ContextMenuGuard';

const GameRouter = () => {
    const { state } = useGameContext();

    switch (state.gameState) {
        case 'setup':
            return <SetupView />;
        case 'admin':
            return <AdminPanel onBack={(data) => {
                // Here we could dispatch to save custom JSON if 'data' is provided,
                // For MVP we just return to setup. 
                // If they click 'Return to setup' without saving, data is undefined.
            }} />;
        case 'playing':
            return <GameView />;
        case 'final_round':
            return <FinalRoundView />;
        case 'finished':
            return <ResultsView />;
        default:
            return <SetupView />;
    }
};

function App() {
    return (
        <GameProvider>
            <ContextMenuGuard>
                <GameRouter />
            </ContextMenuGuard>
        </GameProvider>
    );
}

export default App;
