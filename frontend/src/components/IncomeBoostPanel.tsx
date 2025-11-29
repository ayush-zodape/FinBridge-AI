'use client';

import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Zap,
  Clock,
  MapPin,
  Star,
  Users,
  Fuel,
  BookOpen,
  Briefcase,
  ChevronRight,
  Sparkles,
  Target,
  IndianRupee,
  CheckCircle2
} from 'lucide-react';

interface Tip {
  title: string;
  description: string;
  potential_earning: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  icon: string;
}

interface IncomeBoostData {
  occupation: string;
  user_platforms: string[];
  recommended_platforms: string[];
  tips: Tip[];
  potential_monthly_boost: {
    min: number;
    max: number;
    formatted: string;
  };
  categories: string[];
}

const difficultyColors = {
  'Easy': 'bg-green-100 text-green-700',
  'Medium': 'bg-yellow-100 text-yellow-700',
  'Hard': 'bg-red-100 text-red-700'
};

const categoryLabels: Record<string, string> = {
  'delivery': '🛵 Delivery Partner',
  'ride_hailing': '🚗 Cab/Ride Driver',
  'general': '💼 All Gig Workers'
};

export default function IncomeBoostPanel() {
  const [data, setData] = useState<IncomeBoostData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [expandedTip, setExpandedTip] = useState<number | null>(null);
  const [completedTips, setCompletedTips] = useState<Set<number>>(new Set());

  useEffect(() => {
    fetchTips();
  }, [selectedCategory]);

  const fetchTips = async () => {
    try {
      setIsLoading(true);
      const url = selectedCategory 
        ? `http://localhost:8000/api/income-boost-tips?category=${selectedCategory}`
        : 'http://localhost:8000/api/income-boost-tips';
      
      const response = await fetch(url);
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error('Failed to fetch income boost tips:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTipComplete = (index: number) => {
    setCompletedTips(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-gray-500">
        Failed to load income boost tips.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Zap className="w-7 h-7 text-yellow-500" />
            Income Boost Tips
          </h2>
          <p className="text-gray-600">Smart strategies to increase your earnings</p>
        </div>
      </div>

      {/* Potential Earnings Card */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-emerald-100 text-sm font-medium">Potential Monthly Boost</p>
            <p className="text-3xl font-bold mt-1">{data.potential_monthly_boost.formatted}</p>
            <p className="text-emerald-100 text-sm mt-2">
              By implementing the top strategies below
            </p>
          </div>
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
            <TrendingUp className="w-8 h-8" />
          </div>
        </div>
        
        {/* Progress */}
        <div className="mt-4 pt-4 border-t border-white/20">
          <div className="flex items-center justify-between text-sm">
            <span>{completedTips.size} of {data.tips.length} tips implemented</span>
            <span>{Math.round((completedTips.size / data.tips.length) * 100)}%</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full mt-2 overflow-hidden">
            <div 
              className="h-full bg-white rounded-full transition-all"
              style={{ width: `${(completedTips.size / data.tips.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Category Selector */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {data.categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category === selectedCategory ? '' : category)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              (selectedCategory === category) || (!selectedCategory && category === data.occupation)
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {categoryLabels[category] || category}
          </button>
        ))}
      </div>

      {/* Recommended Platforms */}
      {data.recommended_platforms.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
            <Target className="w-4 h-4" />
            Recommended Platforms for You
          </h3>
          <div className="flex flex-wrap gap-2">
            {data.recommended_platforms.map((platform) => (
              <span 
                key={platform}
                className={`px-3 py-1 rounded-full text-sm ${
                  data.user_platforms.includes(platform.toLowerCase())
                    ? 'bg-green-100 text-green-700'
                    : 'bg-blue-100 text-blue-700'
                }`}
              >
                {platform}
                {data.user_platforms.includes(platform.toLowerCase()) && ' ✓'}
              </span>
            ))}
          </div>
          {data.user_platforms.length > 0 && (
            <p className="text-sm text-blue-600 mt-2">
              You're already on: {data.user_platforms.join(', ')}
            </p>
          )}
        </div>
      )}

      {/* Tips List */}
      <div className="space-y-3">
        {data.tips.map((tip, index) => {
          const isExpanded = expandedTip === index;
          const isCompleted = completedTips.has(index);
          
          return (
            <div 
              key={index}
              className={`bg-white rounded-xl border transition-all ${
                isCompleted 
                  ? 'border-green-300 bg-green-50/50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div 
                className="p-4 cursor-pointer"
                onClick={() => setExpandedTip(isExpanded ? null : index)}
              >
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                    isCompleted ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    {tip.icon}
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className={`font-semibold ${isCompleted ? 'text-green-700' : 'text-gray-900'}`}>
                        {tip.title}
                      </h4>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${difficultyColors[tip.difficulty]}`}>
                        {tip.difficulty}
                      </span>
                    </div>
                    
                    <p className={`text-sm mt-1 ${isExpanded ? '' : 'line-clamp-1'} ${
                      isCompleted ? 'text-green-600' : 'text-gray-600'
                    }`}>
                      {tip.description}
                    </p>
                    
                    {/* Earning Potential */}
                    <div className="flex items-center gap-2 mt-2">
                      <IndianRupee className="w-4 h-4 text-emerald-500" />
                      <span className="text-sm font-medium text-emerald-600">
                        {tip.potential_earning}
                      </span>
                    </div>
                  </div>
                  
                  {/* Expand Arrow */}
                  <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${
                    isExpanded ? 'rotate-90' : ''
                  }`} />
                </div>
              </div>
              
              {/* Expanded Content */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-0">
                  <div className="ml-15 pl-15 border-t border-gray-100 pt-3 mt-1">
                    <p className="text-gray-600 text-sm mb-4">{tip.description}</p>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTipComplete(index);
                      }}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                        isCompleted
                          ? 'bg-green-500 text-white hover:bg-green-600'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isCompleted ? 'Implemented ✓' : 'Mark as Implemented'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-5">
        <h3 className="font-semibold text-purple-800 mb-3 flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          Quick Win Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-white rounded-lg p-3 border border-purple-100">
            <div className="flex items-center gap-2 text-purple-700 font-medium">
              <Clock className="w-4 h-4" />
              Peak Hours
            </div>
            <p className="text-xs text-gray-600 mt-1">
              Work 12-2 PM & 7-10 PM for max orders
            </p>
          </div>
          <div className="bg-white rounded-lg p-3 border border-purple-100">
            <div className="flex items-center gap-2 text-purple-700 font-medium">
              <Users className="w-4 h-4" />
              Refer & Earn
            </div>
            <p className="text-xs text-gray-600 mt-1">
              ₹500-2000 per referral on most apps
            </p>
          </div>
          <div className="bg-white rounded-lg p-3 border border-purple-100">
            <div className="flex items-center gap-2 text-purple-700 font-medium">
              <Star className="w-4 h-4" />
              Rating Boost
            </div>
            <p className="text-xs text-gray-600 mt-1">
              4.8+ rating = priority orders
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
