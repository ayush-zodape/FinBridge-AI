'use client';

import { useState, useEffect } from 'react';
import { 
  Heart, 
  Phone, 
  Wind, 
  Sun, 
  Shield, 
  MessageCircle,
  X,
  ChevronRight,
  Sparkles,
  Coffee,
  Moon,
  Music
} from 'lucide-react';

interface WellnessPanelProps {
  onClose?: () => void;
  isModal?: boolean;
}

const CRISIS_RESOURCES = [
  { name: 'iCall (Tata Institute)', phone: '9152987821', available: 'Mon-Sat, 8am-10pm' },
  { name: 'Vandrevala Foundation', phone: '1860-2662-345', available: '24/7' },
  { name: 'NIMHANS Helpline', phone: '080-46110007', available: '24/7' },
  { name: 'Snehi', phone: '044-24640050', available: '24/7' },
];

const BREATHING_STEPS = [
  { phase: 'Breathe In', duration: 4, instruction: 'Slowly inhale through your nose...' },
  { phase: 'Hold', duration: 4, instruction: 'Hold your breath gently...' },
  { phase: 'Breathe Out', duration: 6, instruction: 'Slowly exhale through your mouth...' },
  { phase: 'Rest', duration: 2, instruction: 'Rest before the next breath...' },
];

const FINANCIAL_AFFIRMATIONS = [
  "This is temporary. You've overcome challenges before.",
  "Your worth is not defined by your bank balance.",
  "Taking one small step today is enough.",
  "It's okay to ask for help. Everyone needs it sometimes.",
  "Financial struggles don't make you a failure.",
  "You're doing the best you can with what you have.",
  "Tomorrow is a new opportunity to earn and grow.",
  "Many successful people faced similar struggles.",
];

const QUICK_RELIEF_TIPS = [
  {
    icon: Coffee,
    title: 'Take a 5-minute break',
    description: 'Step away, stretch, and have some chai. You deserve a pause.'
  },
  {
    icon: MessageCircle,
    title: 'Talk to someone',
    description: 'Call a friend or family member. Sharing helps lighten the load.'
  },
  {
    icon: Music,
    title: 'Listen to calming music',
    description: 'Put on some soft music or nature sounds for 10 minutes.'
  },
  {
    icon: Moon,
    title: 'Rest if you can',
    description: 'Even a 15-minute power nap can reset your stress levels.'
  },
];

export default function WellnessPanel({ onClose, isModal = false }: WellnessPanelProps) {
  const [activeSection, setActiveSection] = useState<'main' | 'breathing' | 'resources' | 'affirmations'>('main');
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathingStep, setBreathingStep] = useState(0);
  const [breathingTimer, setBreathingTimer] = useState(0);
  const [currentAffirmation, setCurrentAffirmation] = useState(0);

  // Breathing exercise timer
  useEffect(() => {
    if (!breathingActive) return;

    const currentStep = BREATHING_STEPS[breathingStep];
    
    if (breathingTimer < currentStep.duration) {
      const timer = setTimeout(() => {
        setBreathingTimer(t => t + 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // Move to next step
      setBreathingTimer(0);
      setBreathingStep(s => (s + 1) % BREATHING_STEPS.length);
    }
  }, [breathingActive, breathingTimer, breathingStep]);

  // Rotate affirmations
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentAffirmation(a => (a + 1) % FINANCIAL_AFFIRMATIONS.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const startBreathing = () => {
    setBreathingActive(true);
    setBreathingStep(0);
    setBreathingTimer(0);
    setActiveSection('breathing');
  };

  const stopBreathing = () => {
    setBreathingActive(false);
    setActiveSection('main');
  };

  const containerClass = isModal 
    ? 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'
    : 'bg-white rounded-xl shadow-lg';

  const panelClass = isModal
    ? 'bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto'
    : '';

  const renderMain = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-pink-100 to-purple-100 rounded-full mb-4">
          <Heart className="w-8 h-8 text-pink-500" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">You're Not Alone</h2>
        <p className="text-gray-600 mt-2">
          Financial stress affects everyone. Take a moment for yourself.
        </p>
      </div>

      {/* Affirmation Card */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-5 border border-blue-100">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-purple-500 mt-1 flex-shrink-0" />
          <div>
            <p className="text-gray-700 italic leading-relaxed">
              "{FINANCIAL_AFFIRMATIONS[currentAffirmation]}"
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={startBreathing}
          className="flex flex-col items-center gap-2 p-4 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-colors border border-emerald-100"
        >
          <Wind className="w-8 h-8 text-emerald-500" />
          <span className="font-medium text-gray-700">Breathing Exercise</span>
          <span className="text-xs text-gray-500">Calm your mind</span>
        </button>

        <button
          onClick={() => setActiveSection('resources')}
          className="flex flex-col items-center gap-2 p-4 bg-red-50 rounded-xl hover:bg-red-100 transition-colors border border-red-100"
        >
          <Phone className="w-8 h-8 text-red-500" />
          <span className="font-medium text-gray-700">Talk to Someone</span>
          <span className="text-xs text-gray-500">Free helplines</span>
        </button>
      </div>

      {/* Quick Relief Tips */}
      <div>
        <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <Sun className="w-5 h-5 text-amber-500" />
          Quick Relief Tips
        </h3>
        <div className="space-y-2">
          {QUICK_RELIEF_TIPS.map((tip, index) => (
            <div
              key={index}
              className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <tip.icon className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-700">{tip.title}</p>
                <p className="text-sm text-gray-500">{tip.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Financial Context */}
      <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium text-amber-800">Remember</p>
            <p className="text-sm text-amber-700 mt-1">
              Financial difficulties are often temporary. Many gig workers face income fluctuations. 
              FinBridge AI is here to help you plan and manage through tough times.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderBreathing = () => {
    const currentStep = BREATHING_STEPS[breathingStep];
    const progress = (breathingTimer / currentStep.duration) * 100;

    return (
      <div className="text-center space-y-8 py-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">4-4-6 Breathing</h2>
          <p className="text-gray-600 mt-2">A calming technique to reduce stress</p>
        </div>

        {/* Breathing Circle */}
        <div className="relative w-48 h-48 mx-auto">
          <div 
            className={`absolute inset-0 rounded-full transition-all duration-1000 ${
              currentStep.phase === 'Breathe In' 
                ? 'bg-blue-100 scale-100' 
                : currentStep.phase === 'Hold'
                ? 'bg-purple-100 scale-110'
                : currentStep.phase === 'Breathe Out'
                ? 'bg-emerald-100 scale-90'
                : 'bg-gray-100 scale-95'
            }`}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-2xl font-bold text-gray-800">{currentStep.phase}</p>
            <p className="text-4xl font-bold text-blue-500 mt-2">
              {currentStep.duration - breathingTimer}
            </p>
          </div>
          {/* Progress Ring */}
          <svg className="absolute inset-0 w-48 h-48 -rotate-90">
            <circle
              cx="96"
              cy="96"
              r="88"
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="8"
            />
            <circle
              cx="96"
              cy="96"
              r="88"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={553}
              strokeDashoffset={553 - (553 * progress) / 100}
              className="transition-all duration-1000"
            />
          </svg>
        </div>

        <p className="text-gray-600 italic">{currentStep.instruction}</p>

        <button
          onClick={stopBreathing}
          className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
        >
          End Exercise
        </button>
      </div>
    );
  };

  const renderResources = () => (
    <div className="space-y-6">
      <button
        onClick={() => setActiveSection('main')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
      >
        <ChevronRight className="w-4 h-4 rotate-180" />
        Back
      </button>

      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
          <Phone className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Free Helplines</h2>
        <p className="text-gray-600 mt-2">
          Trained counselors are available to listen and help
        </p>
      </div>

      <div className="space-y-3">
        {CRISIS_RESOURCES.map((resource, index) => (
          <a
            key={index}
            href={`tel:${resource.phone}`}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors border border-gray-200"
          >
            <div>
              <p className="font-semibold text-gray-800">{resource.name}</p>
              <p className="text-sm text-gray-500">{resource.available}</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-blue-600">{resource.phone}</p>
              <p className="text-xs text-gray-500">Tap to call</p>
            </div>
          </a>
        ))}
      </div>

      <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> All calls are confidential and free. Counselors speak Hindi and English.
          You can also just talk about feeling stressed - it doesn't have to be a crisis.
        </p>
      </div>
    </div>
  );

  const content = (
    <div className={`${panelClass} p-6`}>
      {/* Close button for modal */}
      {isModal && onClose && (
        <div className="flex justify-end mb-2">
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
      )}

      {activeSection === 'main' && renderMain()}
      {activeSection === 'breathing' && renderBreathing()}
      {activeSection === 'resources' && renderResources()}
    </div>
  );

  if (isModal) {
    return (
      <div className={containerClass} onClick={onClose}>
        <div onClick={e => e.stopPropagation()}>
          {content}
        </div>
      </div>
    );
  }

  return content;
}

// Floating Wellness Button Component
export function WellnessFloatingButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center z-40 group"
        title="Feeling stressed? Click for support"
      >
        <Heart className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
      </button>

      {/* Modal */}
      {isOpen && (
        <WellnessPanel isModal onClose={() => setIsOpen(false)} />
      )}
    </>
  );
}
