import React, { useState } from 'react';
import { useGameContext } from '../context/GameContext';
import { Settings, Users, Play, Plus, X, Edit3 } from 'lucide-react';

const TEAM_COLORS = [
    '#ef4444', '#3b82f6', '#10b981', '#f59e0b',
    '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'
];

const SetupView = () => {
    const { state, dispatch } = useGameContext();

    const [config, setConfig] = useState(state.gameConfig);
    const [teams, setTeams] = useState(
        state.teams.length >= 2 ? state.teams : [
            { id: 1, name: 'Equipo 1', color: TEAM_COLORS[0] },
            { id: 2, name: 'Equipo 2', color: TEAM_COLORS[1] }
        ]
    );
    // We can also store `customQuestions` in local state if returned from AdminPanel 
    const [customQuestions, setCustomQuestions] = useState(null);

    const handleConfigChange = (e) => {
        const { name, value, type, checked } = e.target;
        setConfig(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const addTeam = () => {
        if (teams.length >= 8) return;
        const newId = Math.max(0, ...teams.map(t => t.id)) + 1;
        setTeams([...teams, { id: newId, name: `Equipo ${teams.length + 1}`, color: TEAM_COLORS[teams.length % TEAM_COLORS.length] }]);
    };

    const removeTeam = (id) => {
        if (teams.length <= 2) return;
        setTeams(teams.filter(t => t.id !== id));
    };

    const updateTeam = (id, field, value) => {
        setTeams(teams.map(t => t.id === id ? { ...t, [field]: value } : t));
    };

    const handleStartGame = () => {
        if (!config.title.trim()) {
            alert("Por favor, ingresa un nombre para la partida");
            return;
        }
        const validTeams = teams.filter(t => t.name.trim() !== '');
        if (validTeams.length < 2) {
            alert("Necesitas al menos 2 equipos con nombre para jugar");
            return;
        }

        dispatch({
            type: 'SETUP_GAME',
            payload: {
                config,
                customQuestions,
                teams: validTeams.map(t => ({
                    ...t,
                    points: 0,
                    streak: 0,
                    correct: 0,
                    incorrect: 0,
                    powerups: config.usePowerUps ? ['double', '5050', 'steal'] : []
                }))
            }
        });

        dispatch({ type: 'START_GAME' });
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', width: '100%', padding: '2rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem', position: 'relative' }}>

                <button
                    onClick={() => dispatch({ type: 'GO_TO_ADMIN' })}
                    className="btn btn-outline"
                    style={{ position: 'absolute', right: 0, top: 0, fontSize: '0.875rem' }}
                >
                    <Edit3 size={16} /> Preguntas
                </button>

                <h1 className="text-gradient" style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>Configuración de Partida</h1>
                <p style={{ color: 'var(--color-text-secondary)' }}>Prepara todo antes de que los estudiantes comiencen a jugar</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                {/* Left Col: Config */}
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
                        <Settings size={24} color="var(--color-primary)" /> Configuración General
                    </h2>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Nombre de la Partida</label>
                        <input
                            type="text"
                            name="title"
                            value={config.title}
                            onChange={handleConfigChange}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
                        />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Materia / Tema (Opcional)</label>
                        <input
                            type="text"
                            name="subject"
                            value={config.subject}
                            onChange={handleConfigChange}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
                            placeholder="Ej. Historia de México"
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                            <input type="checkbox" name="useStreaks" checked={config.useStreaks} onChange={handleConfigChange} style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }} />
                            <span>Activar Rachas (+10% tras 3 aciertos)</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                            <input type="checkbox" name="allowNegative" checked={config.allowNegative} onChange={handleConfigChange} style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }} />
                            <span>Restar puntos por errores</span>
                        </label>
                    </div>
                </div>

                {/* Right Col: Teams */}
                <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column' }}>
                    <h2 style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Users size={24} color="var(--color-accent)" /> Equipos
                        </span>
                        <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', fontWeight: 'normal' }}>{teams.length}/8 Max</span>
                    </h2>

                    <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
                        {teams.map((team) => (
                            <div key={team.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <input
                                    type="color"
                                    value={team.color}
                                    onChange={(e) => updateTeam(team.id, 'color', e.target.value)}
                                    style={{ width: '30px', height: '30px', padding: '0', border: 'none', borderRadius: '4px', cursor: 'pointer', background: 'transparent' }}
                                />
                                <input
                                    type="text"
                                    value={team.name}
                                    onChange={(e) => updateTeam(team.id, 'name', e.target.value)}
                                    style={{ flex: 1, padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
                                />
                                <button
                                    onClick={() => removeTeam(team.id)}
                                    style={{ padding: '0.5rem', color: 'var(--color-danger)', opacity: teams.length <= 2 ? 0.3 : 1, cursor: teams.length <= 2 ? 'not-allowed' : 'pointer' }}
                                    disabled={teams.length <= 2}
                                    title="Eliminar equipo"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        ))}

                        {teams.length < 8 && (
                            <button onClick={addTeam} className="btn btn-outline" style={{ marginTop: '0.5rem', width: '100%', borderColor: 'rgba(255,255,255,0.2)', color: 'var(--color-text-secondary)' }}>
                                <Plus size={18} /> Añadir Equipo
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div style={{ marginTop: '3rem', textAlign: 'center' }}>
                <button onClick={handleStartGame} className="btn btn-primary" style={{ padding: '1rem 3rem', fontSize: '1.25rem' }}>
                    <Play size={24} fill="currentColor" /> ¡Iniciar Partida!
                </button>
            </div>

        </div>
    );
};

export default SetupView;
