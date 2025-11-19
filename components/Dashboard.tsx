import React, { useState } from 'react';
import { GeneratedPlan, DayPlan, DailyMealPlan } from '../types';
import MacroChart from './MacroChart';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ReferenceLine 
} from 'recharts';
import { 
  Utensils, 
  Dumbbell, 
  Flame, 
  Calendar, 
  ChevronDown, 
  ChevronUp, 
  ArrowLeft,
  Coffee,
  Apple,
  Moon,
  TrendingUp,
  BarChart3,
  Activity,
  Share2,
  Copy,
  Check,
  X,
  CheckCircle2,
  Circle
} from 'lucide-react';

interface DashboardProps {
  plan: GeneratedPlan;
  onReset: () => void;
}

// Componente interno para o gráfico miniatura de cada refeição
const MiniMealChart = ({ p, c, f }: { p: number, c: number, f: number }) => {
  const data = [
    { name: 'P', value: p, color: '#10b981' }, // emerald-500
    { name: 'C', value: c, color: '#3b82f6' }, // blue-500
    { name: 'G', value: f, color: '#f59e0b' }, // amber-500
  ];

  // Se todos forem 0, renderiza cinza para não quebrar
  if (p + c + f === 0) return <div className="w-full h-full bg-slate-800 rounded-full border border-slate-700"></div>;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={18}
          outerRadius={28}
          paddingAngle={5}
          dataKey="value"
          stroke="none"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ plan, onReset }) => {
  const [expandedDay, setExpandedDay] = useState<number | null>(1);
  const [shareModalData, setShareModalData] = useState<DayPlan | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [completedExercises, setCompletedExercises] = useState<Record<string, boolean>>({});

  const toggleDay = (day: number) => {
    if (expandedDay === day) {
      setExpandedDay(null);
    } else {
      setExpandedDay(day);
    }
  };

  const toggleExercise = (dayNum: number, exerciseIdx: number) => {
    const key = `${dayNum}-${exerciseIdx}`;
    setCompletedExercises(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Helper to calculate daily totals based on generated meals
  const getDailyStats = (meals: DailyMealPlan) => {
    const totalCalories = 
      meals.breakfast.calories + 
      meals.lunch.calories + 
      meals.snack.calories + 
      meals.dinner.calories;
      
    const totalProtein = 
      meals.breakfast.protein + 
      meals.lunch.protein + 
      meals.snack.protein + 
      meals.dinner.protein;

    const totalCarbs = 
      meals.breakfast.carbs + 
      meals.lunch.carbs + 
      meals.snack.carbs + 
      meals.dinner.carbs;

    const totalFats = 
      meals.breakfast.fats + 
      meals.lunch.fats + 
      meals.snack.fats + 
      meals.dinner.fats;
    
    return { totalCalories, totalProtein, totalCarbs, totalFats };
  };

  // Prepare data for the weekly overview chart
  const weeklyChartData = plan.weeklyPlan.map(day => {
    const stats = getDailyStats(day.meals);
    return {
      name: `Dia ${day.dayNumber}`,
      calorias: stats.totalCalories,
      meta: plan.nutritionSummary.dailyCaloriesTarget
    };
  });

  // Helper to get icon and style for meal type
  const getMealConfig = (type: string) => {
    switch (type) {
      case 'breakfast':
        return { icon: <Coffee className="w-5 h-5" />, label: 'Café da Manhã', color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20' };
      case 'lunch':
        return { icon: <Utensils className="w-5 h-5" />, label: 'Almoço', color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20' };
      case 'snack':
        return { icon: <Apple className="w-5 h-5" />, label: 'Lanche', color: 'text-pink-400', bg: 'bg-pink-400/10', border: 'border-pink-400/20' };
      case 'dinner':
        return { icon: <Moon className="w-5 h-5" />, label: 'Jantar', color: 'text-indigo-400', bg: 'bg-indigo-400/10', border: 'border-indigo-400/20' };
      default:
        return { icon: <Utensils className="w-5 h-5" />, label: type, color: 'text-slate-400', bg: 'bg-slate-800', border: 'border-slate-700' };
    }
  };

  // Share Functionality
  const handleShare = (day: DayPlan) => {
    setShareModalData(day);
    setIsCopied(false);
  };

  const closeModal = () => {
    setShareModalData(null);
  };

  const generateShareText = (day: DayPlan) => {
    const stats = getDailyStats(day.meals);
    let text = `📅 *LIFEFIT - Plano Dia ${day.dayNumber}*\n`;
    text += `📝 ${day.summary}\n\n`;
    
    text += `🍽️ *ALIMENTAÇÃO (${stats.totalCalories} kcal)*\n`;
    text += `• ☕ Café: ${day.meals.breakfast.name} (${day.meals.breakfast.calories}kcal)\n`;
    text += `• 🍽️ Almoço: ${day.meals.lunch.name} (${day.meals.lunch.calories}kcal)\n`;
    text += `• 🍎 Lanche: ${day.meals.snack.name} (${day.meals.snack.calories}kcal)\n`;
    text += `• 🌙 Jantar: ${day.meals.dinner.name} (${day.meals.dinner.calories}kcal)\n\n`;
    
    text += `📊 *Macros*: P:${stats.totalProtein}g | C:${stats.totalCarbs}g | G:${stats.totalFats}g\n\n`;

    if (day.workout) {
      text += `💪 *TREINO: ${day.workout.muscleGroup}* (${day.workout.durationMinutes}min)\n`;
      day.workout.exercises.forEach(ex => {
        text += `• ${ex.name} (${ex.sets}x${ex.reps})\n`;
      });
    } else {
      text += `🧘 *TREINO: Dia de Descanso*\n`;
    }

    text += `\nGerado por LIFEFIT AI`;
    return text;
  };

  const copyToClipboard = async () => {
    if (shareModalData) {
      const text = generateShareText(shareModalData);
      try {
        await navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 3000);
      } catch (err) {
        console.error('Failed to copy', err);
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 pb-20 animate-fade-in relative">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Seu Plano LIFEFIT</h1>
          <p className="text-slate-400">Personalizado pela IA Gemini</p>
        </div>
        <button 
          onClick={onReset}
          className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm border border-slate-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Novo Plano
        </button>
      </div>

      {/* Weekly Calories Chart */}
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-lg mb-8">
         <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <BarChart3 className="text-blue-400 w-5 h-5" /> Progresso de Calorias Semanal
         </h3>
         <div className="h-64 w-full">
           <ResponsiveContainer width="100%" height="100%">
             <BarChart data={weeklyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
               <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
               <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  tick={{fill: '#94a3b8', fontSize: 12}} 
                  tickLine={false} 
                  axisLine={false} 
               />
               <YAxis 
                  stroke="#94a3b8" 
                  tick={{fill: '#94a3b8', fontSize: 12}} 
                  tickLine={false} 
                  axisLine={false} 
               />
               <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '8px' }}
                  cursor={{ fill: '#1e293b', opacity: 0.5 }}
               />
               <ReferenceLine 
                  y={plan.nutritionSummary.dailyCaloriesTarget} 
                  stroke="#f59e0b" 
                  strokeDasharray="3 3" 
                  strokeWidth={2}
               />
               <Bar 
                  dataKey="calorias" 
                  name="Consumido" 
                  fill="#10b981" 
                  radius={[4, 4, 0, 0]} 
                  barSize={40}
                  activeBar={{ fill: '#34d399' }}
               />
             </BarChart>
           </ResponsiveContainer>
         </div>
         <div className="flex justify-center items-center gap-6 mt-4 text-xs text-slate-400">
            <div className="flex items-center gap-2">
               <div className="w-3 h-3 bg-emerald-500 rounded-sm"></div>
               <span>Calorias Planejadas</span>
            </div>
            <div className="flex items-center gap-2">
               <div className="w-3 h-0.5 bg-amber-500 border-t border-dashed border-amber-500 h-0"></div>
               <span>Meta: {plan.nutritionSummary.dailyCaloriesTarget} kcal</span>
            </div>
         </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Macros Card */}
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-lg">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Flame className="text-amber-500" /> Metas Diárias
          </h3>
          <div className="flex items-center justify-between mb-4">
            <div>
               <span className="text-3xl font-bold text-white">{plan.nutritionSummary.dailyCaloriesTarget}</span>
               <span className="text-slate-400 text-sm ml-1">kcal</span>
            </div>
            <div className="text-right">
                <p className="text-emerald-400 text-sm">Foco na nutrição</p>
            </div>
          </div>
          <MacroChart 
            protein={plan.nutritionSummary.dailyProteinTarget}
            carbs={plan.nutritionSummary.dailyCarbsTarget}
            fats={plan.nutritionSummary.dailyFatsTarget}
          />
          <div className="flex justify-between mt-4 text-sm text-slate-400 text-center">
            <div>
                <p className="text-emerald-500 font-bold">{plan.nutritionSummary.dailyProteinTarget}g</p>
                <p>Proteína</p>
            </div>
             <div>
                <p className="text-blue-500 font-bold">{plan.nutritionSummary.dailyCarbsTarget}g</p>
                <p>Carbo</p>
            </div>
             <div>
                <p className="text-amber-500 font-bold">{plan.nutritionSummary.dailyFatsTarget}g</p>
                <p>Gordura</p>
            </div>
          </div>
        </div>

        {/* Advice Card */}
        <div className="lg:col-span-2 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700 shadow-lg flex flex-col justify-center relative overflow-hidden">
           <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
           <h3 className="text-lg font-semibold text-white mb-4 z-10">Conselho do Treinador</h3>
           <blockquote className="text-xl text-slate-200 italic mb-6 z-10">
            "{plan.nutritionSummary.advice}"
           </blockquote>
           <div className="flex gap-4 z-10">
             <div className="bg-slate-900/50 p-4 rounded-xl flex-1 border border-slate-700">
               <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1">Frequência</p>
               <p className="text-white font-medium">7 Dias Planejados</p>
             </div>
             <div className="bg-slate-900/50 p-4 rounded-xl flex-1 border border-slate-700">
               <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1">Intensidade</p>
               <p className="text-white font-medium">Adaptada ao Perfil</p>
             </div>
           </div>
        </div>
      </div>

      {/* Daily Breakdown */}
      <h2 className="text-2xl font-bold text-white mb-6">Cronograma Semanal</h2>
      <div className="space-y-4">
        {plan.weeklyPlan.map((day: DayPlan) => {
          const stats = getDailyStats(day.meals);
          const calorieProgress = Math.min((stats.totalCalories / plan.nutritionSummary.dailyCaloriesTarget) * 100, 100);
          
          return (
            <div key={day.dayNumber} className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden transition-all duration-200">
              <button 
                onClick={() => toggleDay(day.dayNumber)}
                className="w-full flex flex-col md:flex-row items-start md:items-center justify-between p-5 hover:bg-slate-700/50 transition-colors gap-4"
              >
                <div className="flex items-center gap-4 w-full md:w-auto">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-emerald-400 font-bold border border-slate-700 shadow-sm shrink-0">
                    {day.dayNumber}
                  </div>
                  <div className="text-left flex-1">
                    <h4 className="text-white font-semibold text-lg">Dia {day.dayNumber}</h4>
                    <p className="text-slate-400 text-sm line-clamp-1 mb-2">{day.summary}</p>
                    
                    <div className="flex items-center gap-3">
                      {day.workout && (
                        <div className="flex items-center gap-1.5 bg-blue-600/20 text-blue-400 px-2 py-1 rounded-md text-xs font-bold border border-blue-500/30">
                          <Dumbbell className="w-3 h-3" />
                          <span>Treino</span>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2 pl-2 border-l border-slate-700/50">
                        <Coffee className="w-3.5 h-3.5 text-amber-500/50" />
                        <Utensils className="w-3.5 h-3.5 text-emerald-500/50" />
                        <Apple className="w-3.5 h-3.5 text-pink-500/50" />
                        <Moon className="w-3.5 h-3.5 text-indigo-500/50" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                  {/* Calorie Indicator */}
                  <div className="flex items-center gap-3 min-w-[140px]">
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">Calorias</span>
                        <span className={`${calorieProgress > 100 ? 'text-red-400' : 'text-emerald-400'}`}>{stats.totalCalories} kcal</span>
                      </div>
                      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${calorieProgress > 100 ? 'bg-red-500' : 'bg-emerald-500'}`} 
                          style={{ width: `${calorieProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  {expandedDay === day.dayNumber ? <ChevronUp className="text-slate-400 w-5 h-5" /> : <ChevronDown className="text-slate-400 w-5 h-5" />}
                </div>
              </button>

              {expandedDay === day.dayNumber && (
                <div className="p-5 border-t border-slate-700 bg-slate-900/30 animate-fade-in">
                  
                  {/* Share Button Row */}
                  <div className="flex justify-end mb-6">
                    <button 
                      onClick={() => handleShare(day)}
                      className="flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 rounded-lg transition-colors border border-emerald-500/20"
                    >
                      <Share2 className="w-4 h-4" /> Compartilhar Resumo
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    {/* Meals Section */}
                    <div>
                      <h5 className="text-emerald-400 font-semibold mb-4 flex items-center gap-2">
                        <Utensils className="w-4 h-4" /> Plano Alimentar
                      </h5>
                      <div className="space-y-4 mb-4">
                        {Object.entries(day.meals).map(([type, meal]) => {
                           const config = getMealConfig(type);
                           return (
                            <div key={type} className={`p-4 rounded-xl border ${config.border} ${config.bg} relative overflow-hidden`}>
                              <div className="flex justify-between items-start mb-3 relative z-10">
                                <div className="flex items-center gap-2">
                                  <div className={`p-1.5 rounded-lg bg-slate-900/50 ${config.color}`}>
                                    {config.icon}
                                  </div>
                                  <span className={`text-sm font-bold uppercase tracking-wider ${config.color}`}>{config.label}</span>
                                </div>
                                <span className="text-xs font-bold text-white bg-slate-900/60 px-2 py-1 rounded-md border border-slate-700/50">{meal.calories} kcal</span>
                              </div>
                              
                              <div className="flex items-center gap-4 relative z-10">
                                <div className="flex-1 pl-1">
                                  <p className="text-white font-medium mb-1 text-lg">{meal.name}</p>
                                  <p className="text-slate-400 text-xs leading-relaxed mb-3">{meal.ingredients.join(", ")}</p>
                                  
                                  <div className="flex gap-3 text-xs font-mono bg-slate-900/40 p-2 rounded-lg inline-flex border border-slate-700/30">
                                    <span className="text-emerald-400/90">P: {meal.protein}g</span> 
                                    <span className="text-slate-600">|</span>
                                    <span className="text-blue-400/90">C: {meal.carbs}g</span> 
                                    <span className="text-slate-600">|</span>
                                    <span className="text-amber-400/90">G: {meal.fats}g</span>
                                  </div>
                                </div>

                                {/* Mini Chart */}
                                <div className="w-20 h-20 flex-shrink-0">
                                  <MiniMealChart 
                                    p={meal.protein} 
                                    c={meal.carbs} 
                                    f={meal.fats} 
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Daily Nutrition Summary */}
                      <div className="mt-4 bg-slate-800/80 p-4 rounded-xl border border-slate-700 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <h6 className="text-white font-semibold flex items-center gap-2 text-sm">
                            <Activity className="w-4 h-4 text-emerald-400" /> Resumo do Dia
                          </h6>
                          <span className={`text-sm font-bold ${stats.totalCalories > plan.nutritionSummary.dailyCaloriesTarget ? 'text-amber-400' : 'text-emerald-400'}`}>
                            {stats.totalCalories} / {plan.nutritionSummary.dailyCaloriesTarget} kcal
                          </span>
                        </div>
                        
                        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden mb-4 border border-slate-700/50">
                           <div 
                             className={`h-full rounded-full transition-all duration-500 ${
                               stats.totalCalories > plan.nutritionSummary.dailyCaloriesTarget ? 'bg-amber-500' : 'bg-emerald-500'
                             }`} 
                             style={{ width: `${Math.min((stats.totalCalories / plan.nutritionSummary.dailyCaloriesTarget) * 100, 100)}%` }}
                           ></div>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div className="bg-slate-900/50 p-2 rounded-lg text-center border border-slate-700/30">
                            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Proteína</p>
                            <p className="text-emerald-400 font-bold text-sm">{stats.totalProtein}g</p>
                            <p className="text-[10px] text-slate-600">/{plan.nutritionSummary.dailyProteinTarget}g</p>
                          </div>
                          <div className="bg-slate-900/50 p-2 rounded-lg text-center border border-slate-700/30">
                            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Carbo</p>
                            <p className="text-blue-400 font-bold text-sm">{stats.totalCarbs}g</p>
                            <p className="text-[10px] text-slate-600">/{plan.nutritionSummary.dailyCarbsTarget}g</p>
                          </div>
                          <div className="bg-slate-900/50 p-2 rounded-lg text-center border border-slate-700/30">
                            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Gordura</p>
                            <p className="text-amber-400 font-bold text-sm">{stats.totalFats}g</p>
                            <p className="text-[10px] text-slate-600">/{plan.nutritionSummary.dailyFatsTarget}g</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Workout Section */}
                    <div>
                      <h5 className="text-blue-400 font-semibold mb-4 flex items-center gap-2">
                        <Dumbbell className="w-4 h-4" /> Treino do Dia
                      </h5>
                      {day.workout ? (
                        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 h-full flex flex-col">
                           <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-700">
                             <div>
                                <p className="text-slate-400 text-xs uppercase tracking-wider font-bold mb-1">Grupo Muscular</p>
                                <p className="text-white font-bold text-2xl">{day.workout.muscleGroup}</p>
                             </div>
                             <div className="text-right">
                                <div className="bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full text-sm font-medium border border-blue-500/20 inline-flex items-center gap-1">
                                  <TrendingUp className="w-3 h-3" />
                                  {day.workout.durationMinutes} min
                                </div>
                             </div>
                           </div>
                           
                           <div className="flex-1">
                             <ul className="space-y-4">
                               {day.workout.exercises.map((ex, idx) => {
                                 const isCompleted = completedExercises[`${day.dayNumber}-${idx}`];
                                 return (
                                   <li 
                                     key={idx} 
                                     onClick={() => toggleExercise(day.dayNumber, idx)}
                                     className={`group flex items-start gap-4 p-3 rounded-lg transition-all cursor-pointer border ${
                                       isCompleted 
                                         ? 'bg-emerald-500/5 border-emerald-500/20' 
                                         : 'hover:bg-slate-700/30 border-transparent'
                                     }`}
                                   >
                                     <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 transition-colors ${
                                       isCompleted 
                                         ? 'bg-emerald-500 text-white' 
                                         : 'bg-slate-700 text-slate-300 group-hover:bg-blue-600 group-hover:text-white'
                                     }`}>
                                       {isCompleted ? <Check className="w-5 h-5" /> : idx + 1}
                                     </span>
                                     <div className="flex-1">
                                       <p className={`font-medium text-lg leading-tight transition-colors ${
                                         isCompleted ? 'text-slate-500 line-through' : 'text-slate-200'
                                       }`}>{ex.name}</p>
                                       <div className={`flex items-center gap-2 mt-1 transition-opacity ${isCompleted ? 'opacity-50' : 'opacity-100'}`}>
                                          <span className="text-emerald-400 font-mono text-sm bg-emerald-400/10 px-1.5 rounded">{ex.sets} séries</span>
                                          <span className="text-slate-600 text-xs">x</span>
                                          <span className="text-blue-400 font-mono text-sm bg-blue-400/10 px-1.5 rounded">{ex.reps} reps</span>
                                       </div>
                                       {ex.notes && <p className={`text-xs mt-2 italic border-l-2 pl-2 transition-colors ${
                                          isCompleted ? 'text-slate-600 border-slate-800' : 'text-slate-500 border-slate-700'
                                       }`}>{ex.notes}</p>}
                                     </div>
                                     <div className={`flex-shrink-0 self-center transition-colors ${
                                        isCompleted ? 'text-emerald-500' : 'text-slate-600 group-hover:text-slate-400'
                                     }`}>
                                        {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                                     </div>
                                   </li>
                                 );
                               })}
                             </ul>
                           </div>
                        </div>
                      ) : (
                        <div className="bg-slate-800/50 border-2 border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center justify-center h-64 text-center group hover:border-slate-600 transition-colors">
                          <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mb-4 group-hover:bg-slate-700 transition-colors">
                             <Calendar className="w-8 h-8 text-slate-500 group-hover:text-slate-300" />
                          </div>
                          <p className="text-slate-300 font-bold text-lg">Dia de Descanso</p>
                          <p className="text-slate-500 text-sm mt-2 max-w-xs">O descanso é parte essencial do crescimento. Foque na recuperação, hidratação e sono de qualidade.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Share Modal */}
      {shareModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Share2 className="w-5 h-5 text-emerald-400" /> Compartilhar Dia {shareModalData.dayNumber}
              </h3>
              <button onClick={closeModal} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-5 overflow-y-auto custom-scrollbar">
              <p className="text-sm text-slate-400 mb-3">Copie o resumo abaixo para enviar no WhatsApp ou salvar nas notas:</p>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                {generateShareText(shareModalData)}
              </div>
            </div>

            <div className="p-5 border-t border-slate-800 bg-slate-900">
              <button 
                onClick={copyToClipboard}
                className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                  isCopied 
                    ? 'bg-emerald-500 text-white' 
                    : 'bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30'
                }`}
              >
                {isCopied ? (
                  <>
                    <Check className="w-5 h-5" /> Copiado com Sucesso!
                  </>
                ) : (
                  <>
                    <Copy className="w-5 h-5" /> Copiar Texto
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;