import React, { useState } from 'react';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import { UserProfile, GeneratedPlan } from './types';
import { generateLifeFitPlan } from './services/geminiService';
import { HashRouter } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';

function App() {
  const [plan, setPlan] = useState<GeneratedPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFormSubmit = async (profile: UserProfile) => {
    setLoading(true);
    setError(null);
    try {
      const generatedPlan = await generateLifeFitPlan(profile);
      setPlan(generatedPlan);
    } catch (err) {
      setError("Ocorreu um erro ao gerar seu plano. Verifique sua chave API ou tente novamente.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setPlan(null);
    setError(null);
  };

  return (
    <HashRouter>
      <div className="min-h-screen bg-slate-900 text-slate-100 selection:bg-emerald-500 selection:text-white font-sans">
        {/* Decorative background elements */}
        <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-600/10 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]"></div>
        </div>

        <header className="p-4 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-6xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-emerald-900/50">
                L
              </div>
              <span className="text-xl font-bold tracking-tight text-white">LIFEFIT</span>
            </div>
            <div className="text-xs text-slate-500 font-mono">
               POWERED BY GEMINI 2.5
            </div>
          </div>
        </header>

        <main className="pt-8">
          {error && (
            <div className="max-w-2xl mx-auto mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-center gap-3 text-red-400">
              <AlertCircle className="w-5 h-5" />
              <p>{error}</p>
            </div>
          )}

          {!plan ? (
            <Onboarding onSubmit={handleFormSubmit} isLoading={loading} />
          ) : (
            <Dashboard plan={plan} onReset={handleReset} />
          )}
        </main>

        <footer className="py-8 text-center text-slate-600 text-sm mt-12 border-t border-slate-800">
          <p>&copy; {new Date().getFullYear()} LIFEFIT AI. Resultados podem variar. Consulte um médico.</p>
        </footer>
      </div>
    </HashRouter>
  );
}

export default App;