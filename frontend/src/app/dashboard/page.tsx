'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Dashboard from '@/components/Dashboard';
import ChatPanel from '@/components/ChatPanel';
import AlertsPanel from '@/components/AlertsPanel';
import BillRemindersPanel from '@/components/BillRemindersPanel';
import BudgetPlannerPanel from '@/components/BudgetPlannerPanel';
import IncomeBoostPanel from '@/components/IncomeBoostPanel';
import { WellnessFloatingButton } from '@/components/WellnessPanel';
import { useAuth } from '@/context/AuthContext';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Bell, 
  Calendar,
  PieChart,
  User,
  LogOut,
  ChevronDown,
  Loader2,
  Zap
} from 'lucide-react';

type View = 'dashboard' | 'chat' | 'alerts' | 'bills' | 'budget' | 'boost';

export default function DashboardPage() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [userName, setUserName] = useState<string>('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, isAuthenticated, logout, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Redirect to login if not authenticated
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
      return;
    }
    
    if (isAuthenticated && user) {
      setUserName(user.name);
    }
  }, [isAuthenticated, user, isLoading, router]);

  // Show loading while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!isAuthenticated) {
    return null;
  }

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navItems = [
    { id: 'dashboard' as View, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'boost' as View, label: 'Earn More', icon: Zap },
    { id: 'bills' as View, label: 'Bills', icon: Calendar },
    { id: 'budget' as View, label: 'Budget', icon: PieChart },
    { id: 'chat' as View, label: 'AI Assistant', icon: MessageSquare },
    { id: 'alerts' as View, label: 'Alerts', icon: Bell },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">₹</span>
                </div>
                <span className="ml-2 text-xl font-bold text-gray-900">Fin<span className="text-emerald-500">Bridge</span></span>
              </div>
              
              {/* Navigation Items */}
              <div className="hidden sm:ml-8 sm:flex sm:space-x-4">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id)}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                      currentView === item.id
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* User Menu */}
            <div className="flex items-center relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-emerald-600" />
                </div>
                <span className="text-sm font-medium text-gray-700 hidden sm:block">
                  {userName || 'Loading...'}
                </span>
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">{userName}</p>
                    <p className="text-xs text-gray-500">
                      {isAuthenticated && user ? user.email : 'priya@demo.finbridge.ai'}
                    </p>
                  </div>
                  {isAuthenticated ? (
                    <button
                      onClick={handleLogout}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  ) : (
                    <button
                      onClick={() => router.push('/login')}
                      className="w-full px-4 py-2 text-left text-sm text-emerald-600 hover:bg-emerald-50 flex items-center gap-2"
                    >
                      <User className="w-4 h-4" />
                      Login
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="sm:hidden border-t border-gray-200">
          <div className="flex justify-around py-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`flex flex-col items-center px-3 py-2 text-xs font-medium ${
                  currentView === item.id
                    ? 'text-emerald-600'
                    : 'text-gray-500'
                }`}
              >
                <item.icon className="w-5 h-5 mb-1" />
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentView === 'dashboard' && <Dashboard />}
        {currentView === 'boost' && <IncomeBoostPanel />}
        {currentView === 'bills' && <BillRemindersPanel />}
        {currentView === 'budget' && <BudgetPlannerPanel />}
        {currentView === 'chat' && <ChatPanel />}
        {currentView === 'alerts' && <AlertsPanel />}
      </main>

      {/* Click outside to close user menu */}
      {showUserMenu && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setShowUserMenu(false)}
        />
      )}

      {/* Wellness Support Floating Button */}
      <WellnessFloatingButton />
    </div>
  );
}
