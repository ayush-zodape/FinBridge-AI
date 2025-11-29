'use client';

import { useState, useEffect } from 'react';
import { 
  Calendar, 
  Bell, 
  CheckCircle, 
  AlertTriangle, 
  CreditCard,
  Home,
  Zap,
  Smartphone,
  Wifi,
  Film,
  Train,
  Clock,
  ToggleLeft,
  ToggleRight,
  IndianRupee
} from 'lucide-react';

interface Bill {
  id: string;
  name: string;
  amount: number;
  due_day: number;
  category: string;
  merchant: string | null;
  is_autopay: boolean;
  reminder_days_before: number;
  is_active: boolean;
  last_paid_date: string | null;
}

const categoryIcons: Record<string, any> = {
  'Housing': Home,
  'Utilities': Zap,
  'Entertainment': Film,
  'Transportation': Train,
  'Finance': CreditCard,
  'default': Bell
};

const categoryColors: Record<string, string> = {
  'Housing': 'bg-purple-100 text-purple-600',
  'Utilities': 'bg-yellow-100 text-yellow-600',
  'Entertainment': 'bg-pink-100 text-pink-600',
  'Transportation': 'bg-blue-100 text-blue-600',
  'Finance': 'bg-red-100 text-red-600',
  'default': 'bg-gray-100 text-gray-600'
};

export default function BillRemindersPanel() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/bills');
      if (response.ok) {
        const data = await response.json();
        setBills(data);
      }
    } catch (error) {
      console.error('Failed to fetch bills:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAutopay = async (billId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`http://localhost:8000/api/bills/${billId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_autopay: !currentStatus })
      });
      if (response.ok) {
        setBills(prev => prev.map(bill => 
          bill.id === billId ? { ...bill, is_autopay: !currentStatus } : bill
        ));
      }
    } catch (error) {
      console.error('Failed to toggle autopay:', error);
    }
  };

  const getDaysUntilDue = (dueDay: number) => {
    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    let dueDate = new Date(currentYear, currentMonth, dueDay);
    if (dueDay <= currentDay) {
      dueDate = new Date(currentYear, currentMonth + 1, dueDay);
    }
    
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getUrgencyColor = (daysUntil: number) => {
    if (daysUntil <= 3) return 'text-red-600 bg-red-50 border-red-200';
    if (daysUntil <= 7) return 'text-orange-600 bg-orange-50 border-orange-200';
    return 'text-green-600 bg-green-50 border-green-200';
  };

  const totalMonthlyBills = bills.reduce((sum, bill) => sum + bill.amount, 0);
  const upcomingBills = bills.filter(bill => getDaysUntilDue(bill.due_day) <= 7);
  const autopayEnabled = bills.filter(bill => bill.is_autopay).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Bill Reminders</h2>
        <p className="text-gray-600">Never miss a payment with smart reminders</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <IndianRupee className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Monthly</p>
              <p className="text-xl font-bold text-gray-900">₹{totalMonthlyBills.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Due This Week</p>
              <p className="text-xl font-bold text-gray-900">{upcomingBills.length} bills</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Auto-pay Enabled</p>
              <p className="text-xl font-bold text-gray-900">{autopayEnabled}/{bills.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Bills Alert */}
      {upcomingBills.length > 0 && (
        <div className="bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-500 mt-0.5" />
            <div>
              <h3 className="font-semibold text-orange-800">Upcoming Payments</h3>
              <p className="text-sm text-orange-700">
                You have {upcomingBills.length} bill{upcomingBills.length > 1 ? 's' : ''} due in the next 7 days totaling ₹{upcomingBills.reduce((sum, b) => sum + b.amount, 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Bills List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">All Bills</h3>
        </div>
        
        <div className="divide-y divide-gray-100">
          {bills.sort((a, b) => getDaysUntilDue(a.due_day) - getDaysUntilDue(b.due_day)).map((bill) => {
            const daysUntil = getDaysUntilDue(bill.due_day);
            const IconComponent = categoryIcons[bill.category] || categoryIcons['default'];
            const colorClass = categoryColors[bill.category] || categoryColors['default'];
            
            return (
              <div key={bill.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClass}`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{bill.name}</h4>
                      <p className="text-sm text-gray-500">{bill.merchant || bill.category}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    {/* Due Date Badge */}
                    <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getUrgencyColor(daysUntil)}`}>
                      {daysUntil === 0 ? 'Due Today' : 
                       daysUntil === 1 ? 'Due Tomorrow' : 
                       `Due in ${daysUntil} days`}
                    </div>
                    
                    {/* Amount */}
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">₹{bill.amount.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">Due: {bill.due_day}{getOrdinalSuffix(bill.due_day)}</p>
                    </div>
                    
                    {/* Autopay Toggle */}
                    <button 
                      onClick={() => toggleAutopay(bill.id, bill.is_autopay)}
                      className="flex items-center gap-2 text-sm"
                    >
                      {bill.is_autopay ? (
                        <ToggleRight className="w-8 h-8 text-emerald-500" />
                      ) : (
                        <ToggleLeft className="w-8 h-8 text-gray-300" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Autopay Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <CreditCard className="w-5 h-5 text-blue-500 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-800">Auto-pay Protection</h3>
            <p className="text-sm text-blue-700">
              Enable auto-pay to never miss a payment and avoid late fees. We'll notify you before each auto-payment is processed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function getOrdinalSuffix(day: number): string {
  if (day > 3 && day < 21) return 'th';
  switch (day % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
}
