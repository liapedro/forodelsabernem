import React from 'react';
import { useGameContext } from '../context/GameContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Upload, ArrowLeft, Save } from 'lucide-react';
import defaultQuestions from '../assets/questions.json';

const AdminPanel = () => {
    const { dispatch } = useGameContext();
    const [jsonText, setJsonText] = useState(() => JSON.stringify(defaultQuestions, null, 2));
    const [error, setError] = useState('');

    const handleImport = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const parsed = JSON.parse(evt.target.result);
                setJsonText(JSON.stringify(parsed, null, 2));
                setError('');
            } catch (err) {
                setError('El archivo JSON no es válido.');
            }
        };
        reader.readAsText(file);
    };

    const handleExport = () => {
        const blob = new Blob([jsonText], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `jeopardy_questions_${new Date().getTime()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    const handleSaveToGame = () => {
        try {
            const parsed = JSON.parse(jsonText);
            dispatch({ type: 'RETURN_FROM_ADMIN', payload: parsed });
        } catch (err) {
            setError('Error al analizar JSON. Verifica la sintaxis.');
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
            <button onClick={() => dispatch({ type: 'RETURN_FROM_ADMIN', payload: null })} className="btn btn-outline" style={{ marginBottom: '2rem' }}>
                <ArrowLeft size={18} /> Volver a Configuración
            </button>

            <div className="glass-panel" style={{ padding: '2rem' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Gestor de Preguntas (JSON)</h2>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
                    Puedes editar el banco de preguntas directamente aquí, o importar/exportar un archivo `.json`.
                </p>

                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                    <label className="btn btn-outline" style={{ cursor: 'pointer' }}>
                        <Upload size={18} /> Importar JSON
                        <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
                    </label>
                    <button onClick={handleExport} className="btn btn-outline">
                        <Download size={18} /> Exportar JSON
                    </button>
                </div>

                {error && <div style={{ color: 'var(--color-danger)', marginBottom: '1rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--radius-md)' }}>{error}</div>}

                <textarea
                    value={jsonText}
                    onChange={(e) => setJsonText(e.target.value)}
                    style={{
                        width: '100%',
                        height: '400px',
                        background: 'rgba(0,0,0,0.5)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: 'var(--radius-md)',
                        color: 'var(--color-success)',
                        fontFamily: 'monospace',
                        padding: '1rem',
                        resize: 'vertical'
                    }}
                />

                <div style={{ marginTop: '2rem', textAlign: 'right' }}>
                    <button onClick={handleSaveToGame} className="btn btn-primary">
                        <Save size={18} /> Guardar y Regresar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminPanel;
