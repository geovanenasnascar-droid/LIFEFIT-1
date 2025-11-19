import React, { useState } from 'react';
import { ActivityLevel, Gender, Goal, UserProfile } from '../types';
import { Activity, Target, User, ChevronRight, Loader2 } from 'lucide-react';

interface OnboardingProps {
  onSubmit: (profile: UserProfile) => void;
  isLoading: boolean;
}

const Onboarding: React.FC<OnboardingProps> = ({ onSubmit, isLoading }) => {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<UserProfile>({
    age: 25,
    weight: 70,
    height: 175,
    gender: Gender.MALE,
    goal: Goal.LOSE_WEIGHT,
    activityLevel: ActivityLevel.MODERATELY_ACTIVE,
    dietaryRestrictions: ''
  });

  const handleNext = () => {
    setStep(s => s + 1);
  };

  const handleBack = () => {
    setStep(s => s - 1);
  };

  const handleSubmit = () => {
    onSubmit(profile);
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-emerald-400 mb-2 tracking-tight">LIFEFIT</h1>
        <p className="text-slate-400">Seu personal trainer e nutricionista IA</p>
      </div>

      <div className="bg-slate-800 rounded-2xl p-8 shadow-xl border border-slate-700 backdrop-blur-sm">
        {/* Progress Bar */}
        <div className="w-full bg-slate-700 h-2 rounded-full mb-8">
          <div 
            className="bg-emerald-500 h-2 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${(step / 3) * 100}%` }}
          ></div>
        </div>

        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
              <User className="text-emerald-400 w-6 h-6" />
              <h2 className="text-2xl font-semibold text-white">Sobre Você</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Idade</label>
                <input
                  type="number"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  value={profile.age}
                  onChange={(e) => setProfile({ ...profile, age: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Gênero</label>
                <select
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  value={profile.gender}
                  onChange={(e) => setProfile({ ...profile, gender: e.target.value as Gender })}
                >
                  {Object.values(Gender).map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Peso (kg)</label>
                <input
                  type="number"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  value={profile.weight}
                  onChange={(e) => setProfile({ ...profile, weight: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Altura (cm)</label>
                <input
                  type="number"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  value={profile.height}
                  onChange={(e) => setProfile({ ...profile, height: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
            <button onClick={handleNext} className="w-full mt-6 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors">
              Próximo <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
              <Target className="text-emerald-400 w-6 h-6" />
              <h2 className="text-2xl font-semibold text-white">Objetivos</h2>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Qual seu objetivo principal?</label>
              <div className="grid grid-cols-1 gap-3">
                {Object.values(Goal).map((goal) => (
                  <button
                    key={goal}
                    onClick={() => setProfile({ ...profile, goal: goal })}
                    className={`p-4 rounded-lg border text-left transition-all ${
                      profile.goal === goal 
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' 
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Nível de Atividade</label>
              <select
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                value={profile.activityLevel}
                onChange={(e) => setProfile({ ...profile, activityLevel: e.target.value as ActivityLevel })}
              >
                {Object.values(ActivityLevel).map(lvl => <option key={lvl} value={lvl}>{lvl}</option>)}
              </select>
            </div>

            <div className="flex gap-4 mt-6">
              <button onClick={handleBack} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg font-semibold transition-colors">
                Voltar
              </button>
              <button onClick={handleNext} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors">
                Próximo <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
             <div className="flex items-center gap-3 mb-6">
              <Activity className="text-emerald-400 w-6 h-6" />
              <h2 className="text-2xl font-semibold text-white">Preferências</h2>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Restrições Alimentares ou Preferências (Opcional)</label>
              <textarea
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none h-32 resize-none"
                placeholder="Ex: Vegetariano, Alergia a amendoim, Não gosto de peixe, Dieta Keto..."
                value={profile.dietaryRestrictions}
                onChange={(e) => setProfile({ ...profile, dietaryRestrictions: e.target.value })}
              />
            </div>

             <div className="flex gap-4 mt-6">
              <button onClick={handleBack} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg font-semibold transition-colors">
                Voltar
              </button>
              <button 
                onClick={handleSubmit} 
                disabled={isLoading}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-900/50 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Gerar Plano Personalizado"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
