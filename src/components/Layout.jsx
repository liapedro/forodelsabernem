import React from 'react';
import Leaderboard from './Leaderboard';
import { useGameContext } from '../context/GameContext';

const Layout = ({ children }) => {
    const { state, dispatch } = useGameContext();

    return (
        <div className="layout-container" style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(250px, 300px) 1fr',
            minHeight: '100vh',
            gap: '1rem',
            padding: '1rem'
        }}>
            <aside className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', textAlign: 'center', textTransform: 'uppercase', letterSpacing: '2px' }}>
                    Ranking
                </h2>

                <Leaderboard />

                <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {state.gameState === 'playing' && (
                        <button
                            onClick={() => {
                                if (window.confirm('¿Seguro que deseas pasar a la Ronda Final?')) {
                                    dispatch({ type: 'GO_FINAL_ROUND' });
                                }
                            }}
                            className="btn btn-outline"
                            style={{ width: '100%', color: 'var(--color-warning)', borderColor: 'var(--color-warning)' }}
                        >
                            Ir a Ronda Final
                        </button>
                    )}

                    <button
                        onClick={() => {
                            if (window.confirm('¿Deseas reiniciar y abandonar la partida actual?')) {
                                dispatch({ type: 'RESET_GAME' });
                            }
                        }}
                        className="btn btn-outline"
                        style={{ width: '100%', color: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}
                    >
                        Abandonar Partida
                    </button>
                </div>
            </aside>

            <main className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
                {children}
            </main>
        </div>
    );
};

export default Layout;
