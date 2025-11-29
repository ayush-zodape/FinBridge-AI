'use client';

import { useState, useEffect } from 'react';
import { 
  PieChart, 
  TrendingUp, 
  TrendingDown,
  Target,
  Lightbulb,
  IndianRupee,
  ShoppingCart,
  Home,
  Car,
  Utensils,
  Zap,
  Film,
  Heart,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Pencil,
  X,
  Check,
  Plus,
  Trash2,
  ChevronDown
} from 'lucide-react';

interface SpendingData {
  category: string;
  spent: number;
  limit: number;
  percentage: number;
}

interface Insight {
  category: string;
  spent: number;
  budget: number;
  percentage: number;
  trend: 'under' | 'over' | 'on_track';
  suggestion: string;
}

const categoryIcons: Record<string, any> = {
  'Food': Utensils,
  'Transportation': Car,
  'Housing': Home,
  'Utilities': Zap,
  'Entertainment': Film,
  'Shopping': ShoppingCart,
  'Health': Heart,
  'Personal': Sparkles,
  'Transfer': IndianRupee,
  'Groceries': ShoppingCart,
  'Education': Target,
  'Insurance': Heart,
  'Investments': TrendingUp,
  'Subscriptions': Film,
  'default': PieChart
};

const categoryColors: Record<string, { bg: string; text: string; bar: string }> = {
  'Food': { bg: 'bg-orange-100', text: 'text-orange-600', bar: 'bg-orange-500' },
  'Transportation': { bg: 'bg-blue-100', text: 'text-blue-600', bar: 'bg-blue-500' },
  'Housing': { bg: 'bg-purple-100', text: 'text-purple-600', bar: 'bg-purple-500' },
  'Utilities': { bg: 'bg-yellow-100', text: 'text-yellow-600', bar: 'bg-yellow-500' },
  'Entertainment': { bg: 'bg-pink-100', text: 'text-pink-600', bar: 'bg-pink-500' },
  'Shopping': { bg: 'bg-indigo-100', text: 'text-indigo-600', bar: 'bg-indigo-500' },
  'Health': { bg: 'bg-red-100', text: 'text-red-600', bar: 'bg-red-500' },
  'Personal': { bg: 'bg-teal-100', text: 'text-teal-600', bar: 'bg-teal-500' },
  'Transfer': { bg: 'bg-emerald-100', text: 'text-emerald-600', bar: 'bg-emerald-500' },
  'Groceries': { bg: 'bg-lime-100', text: 'text-lime-600', bar: 'bg-lime-500' },
  'Education': { bg: 'bg-cyan-100', text: 'text-cyan-600', bar: 'bg-cyan-500' },
  'Insurance': { bg: 'bg-rose-100', text: 'text-rose-600', bar: 'bg-rose-500' },
  'Investments': { bg: 'bg-green-100', text: 'text-green-600', bar: 'bg-green-500' },
  'Subscriptions': { bg: 'bg-violet-100', text: 'text-violet-600', bar: 'bg-violet-500' },
  'default': { bg: 'bg-gray-100', text: 'text-gray-600', bar: 'bg-gray-500' }
};

// Preset categories for quick add
const PRESET_CATEGORIES = [
  { name: 'Food', defaultLimit: 6000, priority: 'essential' },
  { name: 'Transportation', defaultLimit: 4000, priority: 'essential' },
  { name: 'Housing', defaultLimit: 15000, priority: 'essential' },
  { name: 'Utilities', defaultLimit: 3000, priority: 'essential' },
  { name: 'Groceries', defaultLimit: 5000, priority: 'essential' },
  { name: 'Health', defaultLimit: 2000, priority: 'essential' },
  { name: 'Entertainment', defaultLimit: 2000, priority: 'discretionary' },
  { name: 'Shopping', defaultLimit: 3000, priority: 'discretionary' },
  { name: 'Personal', defaultLimit: 2000, priority: 'discretionary' },
  { name: 'Education', defaultLimit: 5000, priority: 'discretionary' },
  { name: 'Insurance', defaultLimit: 2000, priority: 'essential' },
  { name: 'Investments', defaultLimit: 5000, priority: 'discretionary' },
  { name: 'Subscriptions', defaultLimit: 1000, priority: 'discretionary' },
];

export default function BudgetPlannerPanel() {
  const [spending, setSpending] = useState<SpendingData[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalBudget, setTotalBudget] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  
  // Add new budget state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [newLimit, setNewLimit] = useState('');
  const [newPriority, setNewPriority] = useState('discretionary');
  const [showPresetDropdown, setShowPresetDropdown] = useState(false);
  const [isCustomCategory, setIsCustomCategory] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const budgetRes = await fetch('http://localhost:8000/api/budget');
      const budgetData = await budgetRes.json();

      const spendingData: SpendingData[] = budgetData.categories.map((cat: any) => ({
        category: cat.category,
        spent: cat.spent,
        limit: cat.monthly_limit,
        percentage: cat.percentage_used
      }));

      setSpending(spendingData);
      setTotalBudget(budgetData.total_budget);
      setTotalSpent(budgetData.total_spent);
      generateInsights(spendingData);

    } catch (error) {
      console.error('Failed to fetch budget data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateInsights = (spendingData: SpendingData[]) => {
    const newInsights: Insight[] = spendingData
      .filter(s => s.limit > 0)
      .map(s => {
        let trend: 'under' | 'over' | 'on_track' = 'on_track';
        let suggestion = '';

        if (s.percentage > 100) {
          trend = 'over';
          suggestion = `You've exceeded your ${s.category} budget by ₹${(s.spent - s.limit).toLocaleString()}. Consider reducing discretionary spending.`;
        } else if (s.percentage > 80) {
          trend = 'on_track';
          suggestion = `${s.category} spending is at ${s.percentage.toFixed(0)}%. You have ₹${(s.limit - s.spent).toLocaleString()} left for the month.`;
        } else if (s.percentage < 50) {
          trend = 'under';
          suggestion = `Great job! You're well under budget for ${s.category}. Consider saving the difference.`;
        } else {
          trend = 'on_track';
          suggestion = `${s.category} spending is on track at ${s.percentage.toFixed(0)}% of budget.`;
        }

        return {
          category: s.category,
          spent: s.spent,
          budget: s.limit,
          percentage: s.percentage,
          trend,
          suggestion
        };
      })
      .sort((a, b) => b.percentage - a.percentage);

    setInsights(newInsights);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage > 100) return 'bg-red-500';
    if (percentage > 80) return 'bg-orange-500';
    if (percentage > 50) return 'bg-yellow-500';
    return 'bg-emerald-500';
  };

  const startEditing = (category: string, currentLimit: number) => {
    setEditingCategory(category);
    setEditValue(currentLimit.toString());
  };

  const cancelEditing = () => {
    setEditingCategory(null);
    setEditValue('');
  };

  const saveBudgetEdit = async (category: string) => {
    const newLimit = parseFloat(editValue);
    if (isNaN(newLimit) || newLimit <= 0) {
      cancelEditing();
      return;
    }

    try {
      const response = await fetch(`http://localhost:8000/api/budget/${encodeURIComponent(category)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ monthly_limit: newLimit })
      });

      if (response.ok) {
        await fetchData();
      }
    } catch (error) {
      console.error('Failed to update budget:', error);
    } finally {
      cancelEditing();
    }
  };

  const addNewBudget = async () => {
    if (!newCategory.trim() || !newLimit) return;
    
    const limit = parseFloat(newLimit);
    if (isNaN(limit) || limit <= 0) return;

    try {
      const response = await fetch('http://localhost:8000/api/budget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: newCategory.trim(),
          monthly_limit: limit,
          priority: newPriority
        })
      });

      if (response.ok) {
        await fetchData();
        resetAddForm();
      }
    } catch (error) {
      console.error('Failed to add budget:', error);
    }
  };

  const deleteBudget = async (category: string) => {
    if (!confirm(`Delete budget for "${category}"?`)) return;

    try {
      const response = await fetch(`http://localhost:8000/api/budget/${encodeURIComponent(category)}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await fetchData();
      }
    } catch (error) {
      console.error('Failed to delete budget:', error);
    }
  };

  const selectPreset = (preset: typeof PRESET_CATEGORIES[0]) => {
    setNewCategory(preset.name);
    setNewLimit(preset.defaultLimit.toString());
    setNewPriority(preset.priority);
    setIsCustomCategory(false);
    setShowPresetDropdown(false);
  };

  const resetAddForm = () => {
    setShowAddModal(false);
    setNewCategory('');
    setNewLimit('');
    setNewPriority('discretionary');
    setIsCustomCategory(true);
    setShowPresetDropdown(false);
  };

  // Get available presets (not already in budgets)
  const availablePresets = PRESET_CATEGORIES.filter(
    preset => !spending.some(s => s.category.toLowerCase() === preset.name.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  const overBudgetCount = spending.filter(s => s.percentage > 100).length;
  const underBudgetCount = spending.filter(s => s.percentage < 80).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Budget Planner</h2>
          <p className="text-gray-600">AI-powered budget tracking and recommendations</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-emerald-500 text-white rounded-lg hover:from-blue-600 hover:to-emerald-600 transition-all shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add Budget
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Monthly Budget</p>
              <p className="text-xl font-bold text-gray-900">₹{totalBudget.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <IndianRupee className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Spent</p>
              <p className="text-xl font-bold text-gray-900">₹{totalSpent.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Remaining</p>
              <p className={`text-xl font-bold ${totalBudget - totalSpent >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                ₹{Math.abs(totalBudget - totalSpent).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <PieChart className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Budget Used</p>
              <p className="text-xl font-bold text-gray-900">
                {totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(0) : 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      {overBudgetCount > 0 && (
        <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-800">Budget Alert</h3>
              <p className="text-sm text-red-700">
                You've exceeded your budget in {overBudgetCount} categor{overBudgetCount > 1 ? 'ies' : 'y'}. 
                Review your spending below for recommendations.
              </p>
            </div>
          </div>
        </div>
      )}

      {underBudgetCount >= 3 && (
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5" />
            <div>
              <h3 className="font-semibold text-emerald-800">Great Progress!</h3>
              <p className="text-sm text-emerald-700">
                You're under budget in {underBudgetCount} categories. Consider moving extra savings to your emergency fund!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Budget Categories */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Category Budgets</h3>
          <span className="text-sm text-gray-500">{spending.length} categories</span>
        </div>
        
        {spending.length === 0 ? (
          <div className="p-8 text-center">
            <PieChart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">No budget categories yet.</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Your First Budget
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {spending.sort((a, b) => b.percentage - a.percentage).map((item) => {
              const IconComponent = categoryIcons[item.category] || categoryIcons['default'];
              const colors = categoryColors[item.category] || categoryColors['default'];
              const isEditing = editingCategory === item.category;
              
              return (
                <div key={item.category} className="p-4 group">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colors.bg}`}>
                        <IconComponent className={`w-5 h-5 ${colors.text}`} />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{item.category}</h4>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-500">
                            ₹{item.spent.toLocaleString()} of 
                          </span>
                          {isEditing ? (
                            <div className="flex items-center gap-1">
                              <span className="text-sm text-gray-500">₹</span>
                              <input
                                type="number"
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                className="w-24 px-2 py-0.5 text-sm border border-blue-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') saveBudgetEdit(item.category);
                                  if (e.key === 'Escape') cancelEditing();
                                }}
                              />
                              <button 
                                onClick={() => saveBudgetEdit(item.category)}
                                className="p-1 text-green-600 hover:bg-green-50 rounded"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={cancelEditing}
                                className="p-1 text-red-600 hover:bg-red-50 rounded"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <button 
                              onClick={() => startEditing(item.category, item.limit)}
                              className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-2 py-0.5 rounded transition-colors"
                            >
                              ₹{item.limit.toLocaleString()}
                              <Pencil className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className={`text-lg font-semibold ${
                          item.percentage > 100 ? 'text-red-600' : 
                          item.percentage > 80 ? 'text-orange-600' : 'text-emerald-600'
                        }`}>
                          {item.percentage.toFixed(0)}%
                        </span>
                        {item.percentage > 100 && (
                          <p className="text-xs text-red-500">Over by ₹{(item.spent - item.limit).toLocaleString()}</p>
                        )}
                      </div>
                      <button
                        onClick={() => deleteBudget(item.category)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                        title="Delete budget"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all ${getProgressColor(item.percentage)}`}
                      style={{ width: `${Math.min(item.percentage, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* AI Recommendations */}
      {insights.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-500" />
            <h3 className="font-semibold text-gray-900">AI Recommendations</h3>
          </div>
          
          <div className="p-4 space-y-3">
            {insights.slice(0, 4).map((insight, index) => (
              <div 
                key={index}
                className={`p-3 rounded-lg ${
                  insight.trend === 'over' ? 'bg-red-50 border border-red-100' :
                  insight.trend === 'under' ? 'bg-emerald-50 border border-emerald-100' :
                  'bg-blue-50 border border-blue-100'
                }`}
              >
                <div className="flex items-start gap-2">
                  {insight.trend === 'over' ? (
                    <TrendingUp className="w-4 h-4 text-red-500 mt-0.5" />
                  ) : insight.trend === 'under' ? (
                    <TrendingDown className="w-4 h-4 text-emerald-500 mt-0.5" />
                  ) : (
                    <Target className="w-4 h-4 text-blue-500 mt-0.5" />
                  )}
                  <p className={`text-sm ${
                    insight.trend === 'over' ? 'text-red-700' :
                    insight.trend === 'under' ? 'text-emerald-700' :
                    'text-blue-700'
                  }`}>
                    {insight.suggestion}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Budget Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Add Budget Category</h3>
              <button 
                onClick={resetAddForm}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="space-y-4">
              {/* Preset Dropdown */}
              {availablePresets.length > 0 && (
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quick Add from Presets
                  </label>
                  <button
                    onClick={() => setShowPresetDropdown(!showPresetDropdown)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-left flex items-center justify-between hover:border-blue-400 transition-colors"
                  >
                    <span className="text-gray-600">
                      {isCustomCategory ? 'Select a preset category...' : newCategory}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showPresetDropdown ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {showPresetDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                      {availablePresets.map((preset) => {
                        const IconComponent = categoryIcons[preset.name] || categoryIcons['default'];
                        const colors = categoryColors[preset.name] || categoryColors['default'];
                        return (
                          <button
                            key={preset.name}
                            onClick={() => selectPreset(preset)}
                            className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left"
                          >
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colors.bg}`}>
                              <IconComponent className={`w-4 h-4 ${colors.text}`} />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{preset.name}</p>
                              <p className="text-xs text-gray-500">₹{preset.defaultLimit.toLocaleString()}/month • {preset.priority}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="flex-1 h-px bg-gray-200" />
                <span>or create custom</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              {/* Custom Category Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => {
                    setNewCategory(e.target.value);
                    setIsCustomCategory(true);
                  }}
                  placeholder="e.g., Gym, Petrol, Mobile Recharge"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                />
              </div>
              
              {/* Monthly Limit */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Monthly Budget (₹)
                </label>
                <input
                  type="number"
                  value={newLimit}
                  onChange={(e) => setNewLimit(e.target.value)}
                  placeholder="5000"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                />
              </div>
              
              {/* Priority */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <div className="flex gap-3">
                  <button
                    onClick={() => setNewPriority('essential')}
                    className={`flex-1 py-2.5 px-4 rounded-lg border-2 transition-all ${
                      newPriority === 'essential' 
                        ? 'border-blue-500 bg-blue-50 text-blue-700' 
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <span className="font-medium">Essential</span>
                    <p className="text-xs opacity-70">Needs (rent, food)</p>
                  </button>
                  <button
                    onClick={() => setNewPriority('discretionary')}
                    className={`flex-1 py-2.5 px-4 rounded-lg border-2 transition-all ${
                      newPriority === 'discretionary' 
                        ? 'border-purple-500 bg-purple-50 text-purple-700' 
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <span className="font-medium">Discretionary</span>
                    <p className="text-xs opacity-70">Wants (fun, shopping)</p>
                  </button>
                </div>
              </div>
              
              {/* Submit Button */}
              <button
                onClick={addNewBudget}
                disabled={!newCategory.trim() || !newLimit}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-emerald-500 text-white rounded-lg font-medium hover:from-blue-600 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-2"
              >
                Add Budget Category
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
