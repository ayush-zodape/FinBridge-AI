# FinBridge AI - UX/UI Blueprint

## Design System Overview

### Design Principles

| Principle | Description |
|-----------|-------------|
| **Clarity First** | Financial information should be immediately understandable |
| **Calm & Reassuring** | Reduce financial anxiety through calm visual design |
| **Actionable Insights** | Every insight should lead to a clear next step |
| **Inclusive Design** | Accessible to users of all financial literacy levels |
| **Trust Through Transparency** | Always show how numbers are calculated |
| **Progressive Disclosure** | Show summary first, details on demand |

---

## Color System

### Primary Palette

```css
/* colors.css */

:root {
  /* Primary - Trust & Stability */
  --color-primary-50: #E8F4F8;
  --color-primary-100: #B9DEE8;
  --color-primary-200: #8AC8D8;
  --color-primary-300: #5BB2C8;
  --color-primary-400: #2C9CB8;
  --color-primary-500: #1A7A94;  /* Main primary */
  --color-primary-600: #156274;
  --color-primary-700: #104A58;
  --color-primary-800: #0A323C;
  --color-primary-900: #051A1F;

  /* Secondary - Growth & Progress */
  --color-secondary-50: #E6F7ED;
  --color-secondary-100: #B3E8CC;
  --color-secondary-200: #80D9AB;
  --color-secondary-300: #4DCA8A;
  --color-secondary-400: #1ABB69;
  --color-secondary-500: #15965A;  /* Main secondary */
  --color-secondary-600: #107848;
  --color-secondary-700: #0C5A36;
  --color-secondary-800: #073C24;
  --color-secondary-900: #031E12;

  /* Semantic Colors */
  --color-success: #22C55E;
  --color-warning: #F59E0B;
  --color-error: #EF4444;
  --color-info: #3B82F6;

  /* Risk Levels */
  --color-risk-low: #22C55E;
  --color-risk-moderate: #F59E0B;
  --color-risk-high: #F97316;
  --color-risk-critical: #EF4444;

  /* Neutrals */
  --color-gray-50: #F9FAFB;
  --color-gray-100: #F3F4F6;
  --color-gray-200: #E5E7EB;
  --color-gray-300: #D1D5DB;
  --color-gray-400: #9CA3AF;
  --color-gray-500: #6B7280;
  --color-gray-600: #4B5563;
  --color-gray-700: #374151;
  --color-gray-800: #1F2937;
  --color-gray-900: #111827;

  /* Background */
  --color-bg-primary: #FFFFFF;
  --color-bg-secondary: #F9FAFB;
  --color-bg-tertiary: #F3F4F6;
  --color-bg-dark: #111827;

  /* Text */
  --color-text-primary: #111827;
  --color-text-secondary: #4B5563;
  --color-text-tertiary: #9CA3AF;
  --color-text-inverse: #FFFFFF;
}

/* Dark Mode */
@media (prefers-color-scheme: dark) {
  :root {
    --color-bg-primary: #111827;
    --color-bg-secondary: #1F2937;
    --color-bg-tertiary: #374151;
    --color-text-primary: #F9FAFB;
    --color-text-secondary: #D1D5DB;
    --color-text-tertiary: #9CA3AF;
  }
}
```

---

## Typography

```css
/* typography.css */

:root {
  /* Font Family */
  --font-primary: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-display: 'Plus Jakarta Sans', var(--font-primary);
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;

  /* Font Sizes - Mobile First */
  --text-xs: 0.75rem;    /* 12px */
  --text-sm: 0.875rem;   /* 14px */
  --text-base: 1rem;     /* 16px */
  --text-lg: 1.125rem;   /* 18px */
  --text-xl: 1.25rem;    /* 20px */
  --text-2xl: 1.5rem;    /* 24px */
  --text-3xl: 1.875rem;  /* 30px */
  --text-4xl: 2.25rem;   /* 36px */
  --text-5xl: 3rem;      /* 48px */

  /* Line Heights */
  --leading-tight: 1.25;
  --leading-normal: 1.5;
  --leading-relaxed: 1.75;

  /* Font Weights */
  --font-normal: 400;
  --font-medium: 500;
  --font-semibold: 600;
  --font-bold: 700;
}

/* Typography Classes */
.heading-1 {
  font-family: var(--font-display);
  font-size: var(--text-4xl);
  font-weight: var(--font-bold);
  line-height: var(--leading-tight);
  letter-spacing: -0.02em;
}

.heading-2 {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  font-weight: var(--font-semibold);
  line-height: var(--leading-tight);
}

.heading-3 {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: var(--font-semibold);
  line-height: var(--leading-tight);
}

.body-large {
  font-family: var(--font-primary);
  font-size: var(--text-lg);
  line-height: var(--leading-relaxed);
}

.body-default {
  font-family: var(--font-primary);
  font-size: var(--text-base);
  line-height: var(--leading-normal);
}

.body-small {
  font-family: var(--font-primary);
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
}

.caption {
  font-family: var(--font-primary);
  font-size: var(--text-xs);
  line-height: var(--leading-normal);
  color: var(--color-text-tertiary);
}

.money {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}
```

---

## Spacing & Layout

```css
/* spacing.css */

:root {
  /* Spacing Scale */
  --space-0: 0;
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-5: 1.25rem;   /* 20px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
  --space-20: 5rem;     /* 80px */

  /* Border Radius */
  --radius-sm: 0.25rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  --radius-xl: 1rem;
  --radius-2xl: 1.5rem;
  --radius-full: 9999px;

  /* Shadows */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
  --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);

  /* Container Widths */
  --container-sm: 640px;
  --container-md: 768px;
  --container-lg: 1024px;
  --container-xl: 1280px;
}
```

---

## Component Library

### 1. Balance Card

```tsx
// components/BalanceCard.tsx

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatCurrency } from '@/utils/format';
import { TrendIndicator } from './TrendIndicator';

interface BalanceCardProps {
  totalBalance: number;
  change: number;
  changePercent: number;
  accounts: Array<{
    id: string;
    name: string;
    balance: number;
    type: string;
  }>;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({
  totalBalance,
  change,
  changePercent,
  accounts,
}) => {
  const isPositiveChange = change >= 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>Total Balance</Text>
        <Text style={styles.balanceAmount}>
          {formatCurrency(totalBalance)}
        </Text>
        <TrendIndicator
          value={change}
          percent={changePercent}
          period="vs last week"
        />
      </View>

      <View style={styles.accountsList}>
        {accounts.map((account) => (
          <View key={account.id} style={styles.accountRow}>
            <View style={styles.accountInfo}>
              <View style={[
                styles.accountIcon,
                { backgroundColor: getAccountColor(account.type) }
              ]}>
                {getAccountIcon(account.type)}
              </View>
              <Text style={styles.accountName}>{account.name}</Text>
            </View>
            <Text style={styles.accountBalance}>
              {formatCurrency(account.balance)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: '700',
    fontFamily: 'JetBrains Mono',
    color: '#111827',
    marginBottom: 8,
  },
  accountsList: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 16,
  },
  accountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  accountInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  accountName: {
    fontSize: 16,
    color: '#374151',
  },
  accountBalance: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'JetBrains Mono',
    color: '#111827',
  },
});
```

### 2. Cashflow Risk Indicator

```tsx
// components/CashflowRiskIndicator.tsx

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  withSpring 
} from 'react-native-reanimated';

interface CashflowRiskProps {
  score: number;  // 0-100
  level: 'low' | 'moderate' | 'high' | 'critical';
  daysUntilShortfall: number;
  recommendations: string[];
}

const RISK_COLORS = {
  low: '#22C55E',
  moderate: '#F59E0B',
  high: '#F97316',
  critical: '#EF4444',
};

const RISK_BACKGROUNDS = {
  low: '#DCFCE7',
  moderate: '#FEF3C7',
  high: '#FFEDD5',
  critical: '#FEE2E2',
};

export const CashflowRiskIndicator: React.FC<CashflowRiskProps> = ({
  score,
  level,
  daysUntilShortfall,
  recommendations,
}) => {
  const color = RISK_COLORS[level];
  const bgColor = RISK_BACKGROUNDS[level];

  const gaugeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: withSpring(`${(score / 100) * 180 - 90}deg`) }],
  }));

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Cashflow Health</Text>
        <View style={[styles.levelBadge, { backgroundColor: color }]}>
          <Text style={styles.levelText}>{level.toUpperCase()}</Text>
        </View>
      </View>

      {/* Gauge Visualization */}
      <View style={styles.gaugeContainer}>
        <View style={styles.gauge}>
          <View style={styles.gaugeTrack} />
          <Animated.View 
            style={[styles.gaugeNeedle, gaugeAnimatedStyle]}
          />
          <Text style={[styles.gaugeScore, { color }]}>{score}</Text>
        </View>
      </View>

      {/* Shortfall Warning */}
      {daysUntilShortfall > 0 && daysUntilShortfall <= 30 && (
        <View style={styles.warningBox}>
          <Text style={styles.warningIcon}>⚠️</Text>
          <Text style={styles.warningText}>
            Potential shortfall in {daysUntilShortfall} days
          </Text>
        </View>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <View style={styles.recommendations}>
          <Text style={styles.recommendationsTitle}>Quick Tips</Text>
          {recommendations.slice(0, 2).map((rec, index) => (
            <View key={index} style={styles.recommendationItem}>
              <Text style={styles.recommendationBullet}>•</Text>
              <Text style={styles.recommendationText}>{rec}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 20,
    marginVertical: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  levelBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  levelText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  gaugeContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  gauge: {
    width: 160,
    height: 80,
    position: 'relative',
  },
  gaugeTrack: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 12,
    borderColor: '#E5E7EB',
    borderBottomColor: 'transparent',
    transform: [{ rotate: '0deg' }],
  },
  gaugeNeedle: {
    position: 'absolute',
    width: 4,
    height: 60,
    backgroundColor: '#374151',
    bottom: 0,
    left: '50%',
    marginLeft: -2,
    transformOrigin: 'bottom',
    borderRadius: 2,
  },
  gaugeScore: {
    position: 'absolute',
    bottom: -8,
    left: '50%',
    marginLeft: -20,
    width: 40,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '700',
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
  },
  warningIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  warningText: {
    fontSize: 14,
    color: '#92400E',
    flex: 1,
  },
  recommendations: {
    marginTop: 16,
  },
  recommendationsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  recommendationItem: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  recommendationBullet: {
    color: '#6B7280',
    marginRight: 8,
  },
  recommendationText: {
    fontSize: 14,
    color: '#4B5563',
    flex: 1,
  },
});
```

### 3. Chat Interface

```tsx
// components/ChatInterface.tsx

import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
  isTyping?: boolean;
}

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  onSendMessage,
  isLoading,
}) => {
  const [inputText, setInputText] = useState('');
  const scrollViewRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();

  const handleSend = useCallback(() => {
    if (inputText.trim() && !isLoading) {
      onSendMessage(inputText.trim());
      setInputText('');
    }
  }, [inputText, isLoading, onSendMessage]);

  const handleSuggestionTap = useCallback((suggestion: string) => {
    onSendMessage(suggestion);
  }, [onSendMessage]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={insets.top + 44}
    >
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContent}
        onContentSizeChange={() => 
          scrollViewRef.current?.scrollToEnd({ animated: true })
        }
      >
        {/* Welcome Message */}
        {messages.length === 0 && (
          <View style={styles.welcomeContainer}>
            <View style={styles.welcomeIcon}>
              <Text style={styles.welcomeIconText}>👋</Text>
            </View>
            <Text style={styles.welcomeTitle}>Hi! I'm FinBridge</Text>
            <Text style={styles.welcomeSubtitle}>
              Your personal financial coach. Ask me anything about your finances!
            </Text>
            
            <View style={styles.starterQuestions}>
              {STARTER_QUESTIONS.map((question, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.starterButton}
                  onPress={() => handleSuggestionTap(question)}
                >
                  <Text style={styles.starterText}>{question}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Messages */}
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            onSuggestionTap={handleSuggestionTap}
          />
        ))}

        {/* Typing Indicator */}
        {isLoading && (
          <View style={styles.typingContainer}>
            <TypingIndicator />
          </View>
        )}
      </ScrollView>

      {/* Input Area */}
      <View style={[styles.inputContainer, { paddingBottom: insets.bottom + 8 }]}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.textInput}
            placeholder="Ask me anything..."
            placeholderTextColor="#9CA3AF"
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
            ]}
            onPress={handleSend}
            disabled={!inputText.trim() || isLoading}
          >
            <SendIcon color={inputText.trim() && !isLoading ? '#FFFFFF' : '#9CA3AF'} />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const MessageBubble: React.FC<{
  message: Message;
  onSuggestionTap: (text: string) => void;
}> = ({ message, onSuggestionTap }) => {
  const isUser = message.role === 'user';

  return (
    <View style={[
      styles.messageBubbleContainer,
      isUser ? styles.userMessageContainer : styles.assistantMessageContainer,
    ]}>
      {!isUser && (
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>🤖</Text>
          </View>
        </View>
      )}
      
      <View style={[
        styles.messageBubble,
        isUser ? styles.userBubble : styles.assistantBubble,
      ]}>
        <Text style={[
          styles.messageText,
          isUser ? styles.userMessageText : styles.assistantMessageText,
        ]}>
          {message.content}
        </Text>
        
        {/* Suggestions */}
        {message.suggestions && message.suggestions.length > 0 && (
          <View style={styles.suggestionsContainer}>
            {message.suggestions.map((suggestion, index) => (
              <TouchableOpacity
                key={index}
                style={styles.suggestionChip}
                onPress={() => onSuggestionTap(suggestion)}
              >
                <Text style={styles.suggestionText}>{suggestion}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </View>
  );
};

const STARTER_QUESTIONS = [
  "How's my spending this month?",
  "Can I afford a $200 purchase?",
  "Help me create a budget",
  "When will I reach my savings goal?",
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
  },
  welcomeContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  welcomeIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E8F4F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  welcomeIconText: {
    fontSize: 32,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    maxWidth: 280,
    marginBottom: 24,
  },
  starterQuestions: {
    width: '100%',
    gap: 8,
  },
  starterButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  starterText: {
    fontSize: 15,
    color: '#374151',
  },
  messageBubbleContainer: {
    marginVertical: 8,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  userMessageContainer: {
    justifyContent: 'flex-end',
  },
  assistantMessageContainer: {
    justifyContent: 'flex-start',
  },
  avatarContainer: {
    marginRight: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1A7A94',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 16,
  },
  messageBubble: {
    maxWidth: '80%',
    borderRadius: 16,
    padding: 12,
  },
  userBubble: {
    backgroundColor: '#1A7A94',
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 24,
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  assistantMessageText: {
    color: '#374151',
  },
  suggestionsContainer: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionChip: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  suggestionText: {
    fontSize: 14,
    color: '#1A7A94',
  },
  typingContainer: {
    marginVertical: 8,
    marginLeft: 40,
  },
  inputContainer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#F3F4F6',
    borderRadius: 24,
    paddingLeft: 16,
    paddingRight: 4,
    paddingVertical: 4,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingVertical: 8,
    color: '#111827',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1A7A94',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#E5E7EB',
  },
});
```

---

## Screen Layouts

### Home Dashboard

```
┌─────────────────────────────────────┐
│  FinBridge              🔔   👤    │
├─────────────────────────────────────┤
│                                     │
│  ┌─────────────────────────────┐   │
│  │      Total Balance          │   │
│  │      $3,245.67              │   │
│  │      ▲ $234.50 (7.8%)       │   │
│  │                             │   │
│  │  Checking   ●●●4521  $2,100 │   │
│  │  Savings    ●●●8734  $1,145 │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │  Cashflow Health    [LOW]   │   │
│  │       ╭───────╮             │   │
│  │      ╱    28   ╲            │   │
│  │     ╱           ╲           │   │
│  │  💡 You're on track this    │   │
│  │     month!                   │   │
│  └─────────────────────────────┘   │
│                                     │
│  Quick Actions                      │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐      │
│  │ 💬 │ │ 📊 │ │ 🎯 │ │ 💰 │      │
│  │Chat│ │Spend│ │Goal│ │Budget   │
│  └────┘ └────┘ └────┘ └────┘      │
│                                     │
│  Recent Activity                    │
│  ┌─────────────────────────────┐   │
│  │ 🛒 Whole Foods    -$67.32   │   │
│  │    Groceries • Today         │   │
│  ├─────────────────────────────┤   │
│  │ ☕ Starbucks      -$5.75    │   │
│  │    Food & Drink • Today      │   │
│  ├─────────────────────────────┤   │
│  │ 💵 Uber Eats     +$234.50   │   │
│  │    Gig Income • Yesterday    │   │
│  └─────────────────────────────┘   │
│                                     │
├─────────────────────────────────────┤
│  🏠      📊      💬      ⚙️       │
│  Home   Insights  Chat   Settings   │
└─────────────────────────────────────┘
```

### Spending Insights Screen

```
┌─────────────────────────────────────┐
│  ←  Spending Insights              │
├─────────────────────────────────────┤
│                                     │
│  November 2024                      │
│  ◀ ●●●●●○○○○○○○○○○○○○○●●●●●●●●●● ▶ │
│                                     │
│  ┌─────────────────────────────┐   │
│  │  Total Spent                │   │
│  │  $2,456.78                  │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━ 82%  │   │
│  │  $3,000 budget              │   │
│  └─────────────────────────────┘   │
│                                     │
│  By Category                        │
│  ┌─────────────────────────────┐   │
│  │  ████████░░  Rent     $1,200│   │
│  │  ████░░░░░░  Food       $432│   │
│  │  ███░░░░░░░  Transport  $234│   │
│  │  ██░░░░░░░░  Shopping   $156│   │
│  │  █░░░░░░░░░  Other      $434│   │
│  └─────────────────────────────┘   │
│                                     │
│  💡 Insight                         │
│  ┌─────────────────────────────┐   │
│  │  Your food spending is 23%  │   │
│  │  higher than last month.    │   │
│  │  Food delivery increased    │   │
│  │  the most (+$87).           │   │
│  │                             │   │
│  │  [View Details]             │   │
│  └─────────────────────────────┘   │
│                                     │
│  Daily Spending Pattern             │
│  ┌─────────────────────────────┐   │
│  │    ▓                        │   │
│  │    ▓  ▓     ▓               │   │
│  │ ▓  ▓  ▓  ▓  ▓  ▓  ▓        │   │
│  │ M  T  W  T  F  S  S         │   │
│  └─────────────────────────────┘   │
│                                     │
├─────────────────────────────────────┤
│  🏠      📊      💬      ⚙️       │
└─────────────────────────────────────┘
```

### Goal Progress Screen

```
┌─────────────────────────────────────┐
│  ←  Savings Goals                  │
├─────────────────────────────────────┤
│                                     │
│  ┌─────────────────────────────┐   │
│  │  🎯 Emergency Fund          │   │
│  │                             │   │
│  │  $2,500 of $5,000           │   │
│  │  ████████████░░░░░░░░  50%  │   │
│  │                             │   │
│  │  📅 Target: March 2025      │   │
│  │  💰 $312/month to reach     │   │
│  │                             │   │
│  │  [Add Money]  [View Details]│   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │  🏖️ Vacation Fund           │   │
│  │                             │   │
│  │  $800 of $2,000             │   │
│  │  ████████░░░░░░░░░░░░  40%  │   │
│  │                             │   │
│  │  📅 Target: June 2025       │   │
│  │  💰 $171/month to reach     │   │
│  │                             │   │
│  │  [Add Money]  [View Details]│   │
│  └─────────────────────────────┘   │
│                                     │
│  🎉 Milestones                      │
│  ┌─────────────────────────────┐   │
│  │  ✓ 25% of Emergency Fund    │   │
│  │    Reached Nov 1            │   │
│  │                             │   │
│  │  ✓ First $500 saved!        │   │
│  │    Reached Oct 15           │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │     + Create New Goal       │   │
│  └─────────────────────────────┘   │
│                                     │
├─────────────────────────────────────┤
│  🏠      📊      💬      ⚙️       │
└─────────────────────────────────────┘
```

---

## Accessibility Guidelines

### Requirements

| Category | Requirement |
|----------|-------------|
| Color Contrast | Minimum 4.5:1 for normal text, 3:1 for large text |
| Touch Targets | Minimum 44x44 points |
| Font Size | Support dynamic type scaling up to 200% |
| Screen Reader | All interactive elements have accessible labels |
| Motion | Respect reduced motion preferences |
| Focus | Clear focus indicators for keyboard navigation |

### Implementation

```tsx
// utils/accessibility.ts

import { AccessibilityInfo, Platform } from 'react-native';

export const useAccessibility = () => {
  const [isScreenReaderEnabled, setIsScreenReaderEnabled] = useState(false);
  const [isReduceMotionEnabled, setIsReduceMotionEnabled] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then(setIsScreenReaderEnabled);
    AccessibilityInfo.isReduceMotionEnabled().then(setIsReduceMotionEnabled);

    const screenReaderListener = AccessibilityInfo.addEventListener(
      'screenReaderChanged',
      setIsScreenReaderEnabled
    );
    const motionListener = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setIsReduceMotionEnabled
    );

    return () => {
      screenReaderListener.remove();
      motionListener.remove();
    };
  }, []);

  return { isScreenReaderEnabled, isReduceMotionEnabled };
};

// Accessible Money Display
export const AccessibleMoney: React.FC<{
  amount: number;
  currency?: string;
}> = ({ amount, currency = 'USD' }) => {
  const formatted = formatCurrency(amount, currency);
  const readable = `${amount < 0 ? 'negative ' : ''}${Math.abs(amount)} dollars`;

  return (
    <Text
      accessibilityLabel={readable}
      accessibilityRole="text"
      style={styles.money}
    >
      {formatted}
    </Text>
  );
};

// Accessible Progress Bar
export const AccessibleProgress: React.FC<{
  current: number;
  total: number;
  label: string;
}> = ({ current, total, label }) => {
  const percentage = Math.round((current / total) * 100);

  return (
    <View
      accessible={true}
      accessibilityLabel={`${label}: ${percentage}% complete, ${current} of ${total}`}
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: percentage,
      }}
    >
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${percentage}%` }]} />
      </View>
    </View>
  );
};
```

---

## Animation Guidelines

### Principles

1. **Purposeful**: Animations should provide feedback or guide attention
2. **Quick**: Most animations should be 200-300ms
3. **Respectful**: Honor reduced motion preferences
4. **Consistent**: Use a standard easing curve throughout

### Standard Animations

```tsx
// utils/animations.ts

import { withSpring, withTiming, Easing } from 'react-native-reanimated';

export const ANIMATION_CONFIG = {
  // Standard timing
  timing: {
    fast: 150,
    normal: 250,
    slow: 400,
  },
  
  // Spring configs
  spring: {
    gentle: { damping: 15, stiffness: 150 },
    bouncy: { damping: 10, stiffness: 200 },
    stiff: { damping: 20, stiffness: 300 },
  },
  
  // Easing
  easing: {
    default: Easing.bezier(0.25, 0.1, 0.25, 1),
    enter: Easing.bezier(0, 0, 0.2, 1),
    exit: Easing.bezier(0.4, 0, 1, 1),
  },
};

// Fade In animation
export const fadeIn = (duration = 250) => ({
  from: { opacity: 0 },
  to: { opacity: 1 },
  config: { duration },
});

// Slide Up animation
export const slideUp = (duration = 300) => ({
  from: { transform: [{ translateY: 20 }], opacity: 0 },
  to: { transform: [{ translateY: 0 }], opacity: 1 },
  config: { duration },
});

// Scale animation for buttons
export const pressScale = {
  pressed: { transform: [{ scale: 0.96 }] },
  default: { transform: [{ scale: 1 }] },
};

// Number counting animation
export const useCountAnimation = (
  targetValue: number,
  duration = 1000
) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      
      const easedProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic
      setDisplayValue(Math.round(easedProgress * targetValue));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [targetValue, duration]);

  return displayValue;
};
```

---

## Responsive Design

### Breakpoints

```css
/* breakpoints.css */

/* Mobile First */
:root {
  --breakpoint-sm: 640px;
  --breakpoint-md: 768px;
  --breakpoint-lg: 1024px;
  --breakpoint-xl: 1280px;
}

/* Mobile (default) */
.container {
  padding: 16px;
  max-width: 100%;
}

/* Tablet */
@media (min-width: 768px) {
  .container {
    padding: 24px;
    max-width: 720px;
    margin: 0 auto;
  }
  
  .card-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .container {
    padding: 32px;
    max-width: 960px;
  }
  
  .card-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .dashboard-layout {
    display: grid;
    grid-template-columns: 300px 1fr;
    gap: 24px;
  }
}
```

---

*Next: [10-DEV-ROADMAP.md](./10-DEV-ROADMAP.md)*
