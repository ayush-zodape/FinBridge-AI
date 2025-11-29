# 🌉 FinBridge AI

**AI-Powered Financial Companion for India's Gig Workers**

Built at MumbaiHacks 2025 🏆

![FinBridge AI](https://img.shields.io/badge/FinBridge-AI-blue?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.11-green?style=flat-square)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

---

## 🎯 Problem Statement

India has **15+ million gig workers** (delivery partners, drivers, freelancers) with:
- Irregular, unpredictable income
- No financial safety net or emergency savings
- Traditional banking apps designed for salaried workers
- High financial stress leading to mental health issues

**FinBridge AI** bridges this gap with an empathetic, AI-powered financial advisor that understands variable income.

---

## ✨ Features

### 📊 Smart Dashboard
- Real-time income vs expenses tracking
- AI-generated financial health summary
- Spending breakdown by category with trends

### 🤖 AI Financial Advisor
- Conversational assistant in Hindi-English (Hinglish)
- Personalized advice based on spending patterns
- Powered by Google Gemini AI

### 🔔 Proactive Alerts
- Autonomous agent monitors finances 24/7
- Overspending warnings before you run out
- Bill payment reminders
- Low balance predictions

### 💰 Budget Planner
- Custom budget categories
- AI insights on where to cut back
- Progress tracking with visual indicators

### 🎯 Savings Goals
- Set and track financial goals
- Smart contribution suggestions
- Progress visualization

### 💚 Mental Wellness
- Financial distress detection in chat
- Crisis helpline resources (iCall, Vandrevala Foundation)
- Breathing exercises and affirmations

### 📱 Mobile App
- Android APK via Capacitor
- Works offline with local data
- Native mobile experience

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 14, React, Tailwind CSS, Recharts |
| **Backend** | FastAPI, Python 3.11, SQLAlchemy (async) |
| **Database** | SQLite with aiosqlite |
| **AI** | Google Gemini 1.5 Flash |
| **Mobile** | Capacitor 7 (Android) |
| **Deployment** | Docker, DigitalOcean |

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- Google Gemini API key ([Get one here](https://makersuite.google.com/app/apikey))

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your GOOGLE_API_KEY

# Run server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

### Access the App
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000
- **API Docs:** http://localhost:8000/docs

### Demo Login
- **Email:** `priya@demo.finbridge.ai`
- **Password:** `demo123`

---

## 📱 Build Android APK

```bash
cd frontend

# Build Next.js static export
npm run build

# Sync with Android
npx cap sync android

# Build APK
cd android
./gradlew assembleDebug

# APK location: android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 🐳 Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose -f docker-compose.simple.yml up -d --build

# Access at http://localhost:3000
```

---

## 📁 Project Structure

```
finbridge-ai/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app & routes
│   │   ├── agent.py         # AI chat agent
│   │   ├── agentic_engine.py # Autonomous OODA loop
│   │   ├── models.py        # SQLAlchemy models
│   │   ├── database.py      # DB connection
│   │   └── seed_data.py     # Demo data generator
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js pages
│   │   ├── components/      # React components
│   │   └── lib/             # Utilities
│   ├── android/             # Capacitor Android
│   └── Dockerfile
├── docs/                    # Architecture documentation
├── docker-compose.yml
└── README.md
```

---

## 🔌 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/auth/login` | POST | User authentication |
| `/api/insights` | GET | Financial insights |
| `/api/transactions` | GET | Transaction history |
| `/api/chat` | POST | AI chat assistant |
| `/api/alerts` | GET | Smart alerts |
| `/api/bills` | GET/POST | Bill reminders |
| `/api/budget` | GET/POST | Budget management |
| `/api/goals` | GET/POST | Savings goals |
| `/api/tax/estimate` | GET | Tax estimation |

Full API documentation at `/docs` when server is running.

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Team

Built with ❤️ at **MumbaiHacks 2025**

---

## 🙏 Acknowledgments

- Google Gemini for AI capabilities
- MumbaiHacks organizers
- India's gig workers who inspired this solution
