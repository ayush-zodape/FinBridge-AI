# FinBridge AI - ML/AI Modules

## ML Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                ML PIPELINE ARCHITECTURE                                  │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│   DATA LAYER                      FEATURE LAYER                    MODEL LAYER           │
│   ──────────                      ─────────────                    ───────────           │
│                                                                                          │
│   ┌─────────────┐                ┌─────────────┐                 ┌─────────────┐        │
│   │Transactions │───────────────▶│  Feature    │────────────────▶│Transaction  │        │
│   │   (Raw)     │                │ Engineering │                 │Categorizer  │        │
│   └─────────────┘                └─────────────┘                 │(BERT-based) │        │
│                                         │                        └─────────────┘        │
│   ┌─────────────┐                       │                                               │
│   │  Balances   │───────────────────────┤                        ┌─────────────┐        │
│   │   (Daily)   │                       │                        │   Income    │        │
│   └─────────────┘                       ├───────────────────────▶│ Forecaster  │        │
│                                         │                        │   (LSTM)    │        │
│   ┌─────────────┐                       │                        └─────────────┘        │
│   │   User      │───────────────────────┤                                               │
│   │  Profile    │                       │                        ┌─────────────┐        │
│   └─────────────┘                       │                        │   Spend     │        │
│                                         ├───────────────────────▶│ Predictor   │        │
│   ┌─────────────┐                       │                        │ (LightGBM)  │        │
│   │   Chat      │───────────────────────┤                        └─────────────┘        │
│   │  Messages   │                       │                                               │
│   └─────────────┘                       │                        ┌─────────────┐        │
│                                         │                        │  Anomaly    │        │
│                                         ├───────────────────────▶│ Detector    │        │
│                                         │                        │(Isolation F)│        │
│                                         │                        └─────────────┘        │
│                                         │                                               │
│                                         │                        ┌─────────────┐        │
│                                         ├───────────────────────▶│  Cashflow   │        │
│                                         │                        │Risk Scorer  │        │
│                                         │                        │ (Ensemble)  │        │
│                                         │                        └─────────────┘        │
│                                         │                                               │
│                                         │                        ┌─────────────┐        │
│                                         ├───────────────────────▶│   User      │        │
│                                         │                        │ Clustering  │        │
│                                         │                        │  (K-Means)  │        │
│                                         │                        └─────────────┘        │
│                                         │                                               │
│                                         │                        ┌─────────────┐        │
│                                         └───────────────────────▶│ Sentiment & │        │
│                                                                  │  Distress   │        │
│                                                                  │(Transformer)│        │
│                                                                  └─────────────┘        │
│                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Transaction Categorization Model

### Model Specification

| Attribute | Value |
|-----------|-------|
| Model Type | Fine-tuned DistilBERT |
| Base Model | distilbert-base-uncased |
| Task | Multi-class classification |
| Classes | 27 categories |
| Input | Transaction description + merchant name |
| Output | Category ID + confidence score |
| Latency Target | <50ms |

### Feature Engineering

```python
# ml/features/transaction_features.py

from dataclasses import dataclass
from typing import Optional
import re

@dataclass
class TransactionFeatures:
    """Features extracted from a transaction for categorization."""
    
    # Text features
    description_cleaned: str
    merchant_normalized: str
    combined_text: str  # For model input
    
    # Numeric features (for fallback/ensemble)
    amount: float
    amount_bucket: str  # "micro", "small", "medium", "large", "xlarge"
    is_round_amount: bool
    
    # Temporal features
    day_of_week: int
    hour_of_day: Optional[int]
    is_weekend: bool
    
    # Merchant features
    merchant_category_code: Optional[str]
    has_known_merchant: bool

def extract_transaction_features(transaction: dict) -> TransactionFeatures:
    """Extract features from raw transaction data."""
    
    description = transaction.get("description", "")
    merchant = transaction.get("merchant_name", "")
    amount = abs(transaction.get("amount", 0))
    
    # Clean description
    description_cleaned = clean_description(description)
    
    # Normalize merchant
    merchant_normalized = normalize_merchant(merchant)
    
    # Combined text for model
    combined_text = f"{merchant_normalized} {description_cleaned}".strip()
    
    # Amount bucket
    if amount < 5:
        amount_bucket = "micro"
    elif amount < 25:
        amount_bucket = "small"
    elif amount < 100:
        amount_bucket = "medium"
    elif amount < 500:
        amount_bucket = "large"
    else:
        amount_bucket = "xlarge"
    
    # Check if round amount (common for subscriptions)
    is_round = amount == int(amount) or str(amount).endswith('.99') or str(amount).endswith('.00')
    
    return TransactionFeatures(
        description_cleaned=description_cleaned,
        merchant_normalized=merchant_normalized,
        combined_text=combined_text,
        amount=amount,
        amount_bucket=amount_bucket,
        is_round_amount=is_round,
        day_of_week=transaction.get("day_of_week", 0),
        hour_of_day=transaction.get("hour"),
        is_weekend=transaction.get("day_of_week", 0) in [5, 6],
        merchant_category_code=transaction.get("mcc"),
        has_known_merchant=merchant_normalized in KNOWN_MERCHANTS
    )

def clean_description(text: str) -> str:
    """Clean and normalize transaction description."""
    if not text:
        return ""
    
    # Convert to lowercase
    text = text.lower()
    
    # Remove common noise patterns
    patterns_to_remove = [
        r'\b(pending|posted|auth|authorization)\b',
        r'\b(debit|credit|card|purchase)\b',
        r'\b\d{4}\b',  # Last 4 of card
        r'[#*]+\d+',   # Reference numbers
        r'\d{2}/\d{2}', # Dates
        r'xx+\d+',     # Masked numbers
    ]
    
    for pattern in patterns_to_remove:
        text = re.sub(pattern, '', text)
    
    # Remove extra whitespace
    text = ' '.join(text.split())
    
    return text

def normalize_merchant(merchant: str) -> str:
    """Normalize merchant name."""
    if not merchant:
        return ""
    
    merchant = merchant.lower().strip()
    
    # Apply known mappings
    MERCHANT_MAPPINGS = {
        "uber eats": "uber eats",
        "ubereats": "uber eats",
        "doordash": "doordash",
        "door dash": "doordash",
        "amzn": "amazon",
        "amazon.com": "amazon",
        "wm supercenter": "walmart",
        "wal-mart": "walmart",
    }
    
    for pattern, normalized in MERCHANT_MAPPINGS.items():
        if pattern in merchant:
            return normalized
    
    return merchant
```

### Model Training Pipeline

```python
# ml/training/train_categorizer.py

import torch
from transformers import (
    DistilBertTokenizer, 
    DistilBertForSequenceClassification,
    TrainingArguments,
    Trainer
)
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, f1_score
import pandas as pd
import numpy as np

# Category mapping
CATEGORIES = [
    "salary", "gig_income", "freelance", "investments", "other_income",
    "rent", "utilities", "groceries", "restaurants", "food_delivery",
    "transportation", "fuel", "public_transit", "rideshare",
    "healthcare", "pharmacy", "insurance",
    "clothing", "electronics", "shopping",
    "entertainment", "streaming", "subscriptions",
    "fitness", "personal_care", "education", "fees", "transfers", "other"
]

CATEGORY_TO_ID = {cat: idx for idx, cat in enumerate(CATEGORIES)}
ID_TO_CATEGORY = {idx: cat for idx, cat in enumerate(CATEGORIES)}

class TransactionDataset(torch.utils.data.Dataset):
    def __init__(self, texts, labels, tokenizer, max_length=128):
        self.texts = texts
        self.labels = labels
        self.tokenizer = tokenizer
        self.max_length = max_length
    
    def __len__(self):
        return len(self.texts)
    
    def __getitem__(self, idx):
        text = str(self.texts[idx])
        label = self.labels[idx]
        
        encoding = self.tokenizer(
            text,
            truncation=True,
            padding='max_length',
            max_length=self.max_length,
            return_tensors='pt'
        )
        
        return {
            'input_ids': encoding['input_ids'].flatten(),
            'attention_mask': encoding['attention_mask'].flatten(),
            'labels': torch.tensor(label, dtype=torch.long)
        }

def train_categorizer(data_path: str, output_path: str):
    """Train the transaction categorizer model."""
    
    # Load data
    df = pd.read_csv(data_path)
    df['label'] = df['category'].map(CATEGORY_TO_ID)
    
    # Split data
    train_texts, val_texts, train_labels, val_labels = train_test_split(
        df['combined_text'].tolist(),
        df['label'].tolist(),
        test_size=0.15,
        stratify=df['label'],
        random_state=42
    )
    
    # Initialize tokenizer and model
    tokenizer = DistilBertTokenizer.from_pretrained('distilbert-base-uncased')
    model = DistilBertForSequenceClassification.from_pretrained(
        'distilbert-base-uncased',
        num_labels=len(CATEGORIES)
    )
    
    # Create datasets
    train_dataset = TransactionDataset(train_texts, train_labels, tokenizer)
    val_dataset = TransactionDataset(val_texts, val_labels, tokenizer)
    
    # Training arguments
    training_args = TrainingArguments(
        output_dir=output_path,
        num_train_epochs=5,
        per_device_train_batch_size=32,
        per_device_eval_batch_size=64,
        warmup_steps=500,
        weight_decay=0.01,
        logging_dir=f'{output_path}/logs',
        logging_steps=100,
        evaluation_strategy='steps',
        eval_steps=500,
        save_steps=1000,
        load_best_model_at_end=True,
        metric_for_best_model='f1_macro',
    )
    
    # Custom compute metrics
    def compute_metrics(eval_pred):
        predictions, labels = eval_pred
        predictions = np.argmax(predictions, axis=1)
        return {
            'f1_macro': f1_score(labels, predictions, average='macro'),
            'f1_weighted': f1_score(labels, predictions, average='weighted'),
        }
    
    # Initialize trainer
    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=train_dataset,
        eval_dataset=val_dataset,
        compute_metrics=compute_metrics,
    )
    
    # Train
    trainer.train()
    
    # Save model
    trainer.save_model(f'{output_path}/final')
    tokenizer.save_pretrained(f'{output_path}/final')
    
    # Evaluate
    predictions = trainer.predict(val_dataset)
    pred_labels = np.argmax(predictions.predictions, axis=1)
    
    print(classification_report(val_labels, pred_labels, target_names=CATEGORIES))
    
    return model, tokenizer

# Inference class
class TransactionCategorizer:
    def __init__(self, model_path: str):
        self.tokenizer = DistilBertTokenizer.from_pretrained(model_path)
        self.model = DistilBertForSequenceClassification.from_pretrained(model_path)
        self.model.eval()
    
    def predict(self, text: str) -> tuple[str, float]:
        """Predict category for a transaction."""
        inputs = self.tokenizer(
            text,
            truncation=True,
            padding=True,
            max_length=128,
            return_tensors='pt'
        )
        
        with torch.no_grad():
            outputs = self.model(**inputs)
            probabilities = torch.softmax(outputs.logits, dim=1)
            predicted_class = torch.argmax(probabilities, dim=1).item()
            confidence = probabilities[0][predicted_class].item()
        
        return ID_TO_CATEGORY[predicted_class], confidence
    
    def predict_batch(self, texts: list[str]) -> list[tuple[str, float]]:
        """Batch prediction for multiple transactions."""
        inputs = self.tokenizer(
            texts,
            truncation=True,
            padding=True,
            max_length=128,
            return_tensors='pt'
        )
        
        with torch.no_grad():
            outputs = self.model(**inputs)
            probabilities = torch.softmax(outputs.logits, dim=1)
            predicted_classes = torch.argmax(probabilities, dim=1)
            confidences = probabilities.gather(1, predicted_classes.unsqueeze(1)).squeeze()
        
        results = []
        for pred_class, conf in zip(predicted_classes.tolist(), confidences.tolist()):
            results.append((ID_TO_CATEGORY[pred_class], conf))
        
        return results
```

### Evaluation Metrics Target

| Metric | Target | Current |
|--------|--------|---------|
| Overall Accuracy | >90% | - |
| F1 Macro | >85% | - |
| Top-3 Accuracy | >97% | - |
| Latency (p99) | <50ms | - |

---

## 2. Income Forecasting Model

### Model Specification

| Attribute | Value |
|-----------|-------|
| Model Type | LSTM with attention |
| Input Window | 90 days of income history |
| Output | 7, 14, 30 day predictions with confidence intervals |
| Update Frequency | Daily |

### Feature Engineering

```python
# ml/features/income_features.py

import numpy as np
import pandas as pd
from typing import List, Dict
from datetime import datetime, timedelta

def extract_income_features(
    transactions: List[Dict],
    user_profile: Dict,
    as_of_date: datetime
) -> Dict:
    """Extract features for income forecasting."""
    
    # Filter to income transactions
    income_txns = [t for t in transactions if t['amount'] > 0 and is_income_category(t['category_id'])]
    
    # Convert to DataFrame
    df = pd.DataFrame(income_txns)
    df['date'] = pd.to_datetime(df['transaction_date'])
    df = df.sort_values('date')
    
    # Daily aggregation
    daily = df.groupby('date')['amount'].sum().reindex(
        pd.date_range(
            as_of_date - timedelta(days=90),
            as_of_date,
            freq='D'
        ),
        fill_value=0
    )
    
    features = {
        # Time series features (for LSTM input)
        'daily_income_series': daily.values.tolist(),
        
        # Statistical features
        'mean_daily_income': daily.mean(),
        'std_daily_income': daily.std(),
        'median_daily_income': daily.median(),
        'max_daily_income': daily.max(),
        'income_volatility': daily.std() / daily.mean() if daily.mean() > 0 else 0,
        
        # Weekly patterns
        'mean_weekly_income': daily.resample('W').sum().mean(),
        'weekly_income_std': daily.resample('W').sum().std(),
        
        # Day of week patterns
        'dow_mean': [daily[daily.index.dayofweek == i].mean() for i in range(7)],
        
        # Trend features
        'income_trend_30d': calculate_trend(daily.tail(30)),
        'income_trend_7d': calculate_trend(daily.tail(7)),
        
        # Frequency features
        'income_days_ratio': (daily > 0).sum() / len(daily),
        'avg_days_between_income': calculate_avg_gap(daily),
        
        # Source breakdown
        'income_by_source': df.groupby('category_id')['amount'].sum().to_dict(),
        
        # User profile features
        'income_type': user_profile.get('income_type', 'unknown'),
        'estimated_monthly_income': user_profile.get('estimated_monthly_income', 0),
        
        # Calendar features
        'day_of_month': as_of_date.day,
        'day_of_week': as_of_date.weekday(),
        'is_month_end': as_of_date.day >= 28,
        'is_month_start': as_of_date.day <= 5,
    }
    
    return features

def calculate_trend(series: pd.Series) -> float:
    """Calculate linear trend coefficient."""
    if len(series) < 2:
        return 0.0
    x = np.arange(len(series))
    y = series.values
    slope, _ = np.polyfit(x, y, 1)
    return slope

def calculate_avg_gap(series: pd.Series) -> float:
    """Calculate average days between income events."""
    income_dates = series[series > 0].index
    if len(income_dates) < 2:
        return 30.0  # Default
    gaps = [(income_dates[i+1] - income_dates[i]).days for i in range(len(income_dates)-1)]
    return np.mean(gaps)
```

### Model Architecture

```python
# ml/models/income_forecaster.py

import torch
import torch.nn as nn
import numpy as np
from typing import Tuple

class IncomeForecasterLSTM(nn.Module):
    def __init__(
        self,
        input_size: int = 1,
        hidden_size: int = 64,
        num_layers: int = 2,
        dropout: float = 0.2,
        forecast_horizons: list = [7, 14, 30]
    ):
        super().__init__()
        
        self.hidden_size = hidden_size
        self.num_layers = num_layers
        self.forecast_horizons = forecast_horizons
        
        # LSTM layer
        self.lstm = nn.LSTM(
            input_size=input_size,
            hidden_size=hidden_size,
            num_layers=num_layers,
            batch_first=True,
            dropout=dropout
        )
        
        # Attention mechanism
        self.attention = nn.Sequential(
            nn.Linear(hidden_size, hidden_size // 2),
            nn.Tanh(),
            nn.Linear(hidden_size // 2, 1)
        )
        
        # Output heads for each horizon
        self.output_heads = nn.ModuleDict({
            f'horizon_{h}': nn.Sequential(
                nn.Linear(hidden_size, hidden_size // 2),
                nn.ReLU(),
                nn.Dropout(dropout),
                nn.Linear(hidden_size // 2, 3)  # mean, lower, upper
            )
            for h in forecast_horizons
        })
    
    def forward(self, x: torch.Tensor) -> dict:
        """
        Forward pass.
        
        Args:
            x: Input tensor of shape (batch, seq_len, input_size)
        
        Returns:
            Dictionary with predictions for each horizon
        """
        # LSTM forward
        lstm_out, _ = self.lstm(x)  # (batch, seq_len, hidden_size)
        
        # Attention
        attention_weights = torch.softmax(
            self.attention(lstm_out).squeeze(-1),
            dim=1
        )  # (batch, seq_len)
        
        # Weighted sum
        context = torch.bmm(
            attention_weights.unsqueeze(1),
            lstm_out
        ).squeeze(1)  # (batch, hidden_size)
        
        # Generate predictions for each horizon
        predictions = {}
        for horizon in self.forecast_horizons:
            output = self.output_heads[f'horizon_{horizon}'](context)
            predictions[f'{horizon}d'] = {
                'mean': output[:, 0],
                'lower': output[:, 1],
                'upper': output[:, 2]
            }
        
        return predictions

class IncomeForecastingPipeline:
    def __init__(self, model_path: str):
        self.model = IncomeForecasterLSTM()
        self.model.load_state_dict(torch.load(model_path))
        self.model.eval()
        
        # Scaling parameters (saved during training)
        self.scale_mean = 0
        self.scale_std = 1
    
    def predict(self, features: dict) -> dict:
        """Generate income forecast."""
        
        # Prepare input sequence
        daily_series = np.array(features['daily_income_series'])
        
        # Scale
        daily_scaled = (daily_series - self.scale_mean) / self.scale_std
        
        # Convert to tensor
        x = torch.FloatTensor(daily_scaled).unsqueeze(0).unsqueeze(-1)
        
        # Predict
        with torch.no_grad():
            predictions = self.model(x)
        
        # Unscale and format results
        results = {}
        for horizon, pred in predictions.items():
            mean = pred['mean'].item() * self.scale_std + self.scale_mean
            lower = pred['lower'].item() * self.scale_std + self.scale_mean
            upper = pred['upper'].item() * self.scale_std + self.scale_mean
            
            results[horizon] = {
                'predicted_amount': max(0, mean),
                'confidence_lower': max(0, lower),
                'confidence_upper': max(0, upper),
                'confidence_level': 0.80
            }
        
        return results
```

### Training Dataset Structure

```
income_forecasting_dataset/
├── train/
│   ├── user_001.parquet
│   ├── user_002.parquet
│   └── ...
├── validation/
│   └── ...
├── test/
│   └── ...
└── metadata.json
```

**Dataset Schema:**
```json
{
  "user_id": "string",
  "date": "date",
  "daily_income": "float",
  "income_by_source": {
    "salary": "float",
    "gig_income": "float",
    "freelance": "float"
  },
  "user_income_type": "string",
  "target_7d": "float",
  "target_14d": "float",
  "target_30d": "float"
}
```

### Evaluation Metrics

| Metric | Target |
|--------|--------|
| MAE (7d) | <$100 |
| MAE (14d) | <$150 |
| MAE (30d) | <$250 |
| MAPE | <15% |
| Coverage (80% CI) | >78% |

---

## 3. Spend Prediction Model

### Model Specification

| Attribute | Value |
|-----------|-------|
| Model Type | LightGBM |
| Task | Multi-output regression (by category) |
| Input | User features + historical patterns |
| Output | Predicted spend per category |
| Update Frequency | Daily |

### Feature Engineering

```python
# ml/features/spend_features.py

import pandas as pd
import numpy as np
from typing import Dict, List
from datetime import datetime, timedelta

def extract_spend_features(
    transactions: List[Dict],
    recurring: List[Dict],
    user_profile: Dict,
    as_of_date: datetime
) -> Dict:
    """Extract features for spend prediction."""
    
    # Filter to expense transactions
    expenses = [t for t in transactions if t['amount'] < 0]
    df = pd.DataFrame(expenses)
    df['date'] = pd.to_datetime(df['transaction_date'])
    df['amount'] = df['amount'].abs()
    
    # Historical windows
    windows = [7, 14, 30, 60, 90]
    
    features = {}
    
    # Global spending features
    for window in windows:
        window_start = as_of_date - timedelta(days=window)
        window_df = df[df['date'] >= window_start]
        
        features[f'total_spend_{window}d'] = window_df['amount'].sum()
        features[f'avg_daily_spend_{window}d'] = window_df['amount'].sum() / window
        features[f'txn_count_{window}d'] = len(window_df)
        features[f'avg_txn_amount_{window}d'] = window_df['amount'].mean() if len(window_df) > 0 else 0
    
    # Category-level features
    categories = df['category_id'].unique()
    for category in categories:
        cat_df = df[df['category_id'] == category]
        
        for window in [7, 30]:
            window_start = as_of_date - timedelta(days=window)
            window_cat_df = cat_df[cat_df['date'] >= window_start]
            
            features[f'{category}_spend_{window}d'] = window_cat_df['amount'].sum()
            features[f'{category}_txn_count_{window}d'] = len(window_cat_df)
    
    # Day of week patterns
    dow_spend = df.groupby(df['date'].dt.dayofweek)['amount'].mean()
    for i in range(7):
        features[f'dow_{i}_avg_spend'] = dow_spend.get(i, 0)
    
    # Month patterns
    features['day_of_month'] = as_of_date.day
    features['days_until_month_end'] = (as_of_date.replace(day=28) + timedelta(days=4)).replace(day=1) - timedelta(days=1) - as_of_date
    features['days_until_month_end'] = features['days_until_month_end'].days
    
    # Recurring expenses
    features['recurring_monthly_total'] = sum(r['average_amount'] for r in recurring if not r['is_income'])
    features['recurring_count'] = len([r for r in recurring if not r['is_income']])
    
    # Upcoming recurring
    features['upcoming_recurring_7d'] = sum(
        r['average_amount'] for r in recurring 
        if not r['is_income'] and 
        r.get('next_expected_date') and
        (datetime.strptime(r['next_expected_date'], '%Y-%m-%d') - as_of_date).days <= 7
    )
    
    # User profile features
    features['income_type'] = user_profile.get('income_type', 'unknown')
    features['estimated_monthly_income'] = user_profile.get('estimated_monthly_income', 0)
    
    # Trend features
    daily_spend = df.groupby('date')['amount'].sum().reindex(
        pd.date_range(as_of_date - timedelta(days=30), as_of_date, freq='D'),
        fill_value=0
    )
    features['spend_trend_7d'] = calculate_trend(daily_spend.tail(7))
    features['spend_trend_30d'] = calculate_trend(daily_spend)
    
    return features
```

### Model Training

```python
# ml/training/train_spend_predictor.py

import lightgbm as lgb
import pandas as pd
import numpy as np
from sklearn.model_selection import TimeSeriesSplit
from sklearn.metrics import mean_absolute_error, mean_absolute_percentage_error
import joblib

EXPENSE_CATEGORIES = [
    'groceries', 'restaurants', 'food_delivery', 'transportation',
    'entertainment', 'shopping', 'utilities', 'healthcare', 'other'
]

def train_spend_predictor(data_path: str, output_path: str):
    """Train spend prediction model."""
    
    # Load data
    df = pd.read_parquet(data_path)
    
    # Feature columns
    feature_cols = [col for col in df.columns if col not in ['user_id', 'date'] + 
                   [f'target_{cat}_7d' for cat in EXPENSE_CATEGORIES] +
                   [f'target_{cat}_30d' for cat in EXPENSE_CATEGORIES]]
    
    # Train separate model for each category and horizon
    models = {}
    
    for category in EXPENSE_CATEGORIES:
        for horizon in [7, 30]:
            target_col = f'target_{category}_{horizon}d'
            
            X = df[feature_cols]
            y = df[target_col]
            
            # Time series cross-validation
            tscv = TimeSeriesSplit(n_splits=5)
            
            # LightGBM parameters
            params = {
                'objective': 'regression',
                'metric': 'mae',
                'boosting_type': 'gbdt',
                'num_leaves': 31,
                'learning_rate': 0.05,
                'feature_fraction': 0.8,
                'bagging_fraction': 0.8,
                'bagging_freq': 5,
                'verbose': -1
            }
            
            # Train with early stopping
            train_data = lgb.Dataset(X, label=y)
            
            model = lgb.train(
                params,
                train_data,
                num_boost_round=1000,
                valid_sets=[train_data],
                callbacks=[lgb.early_stopping(50)]
            )
            
            models[f'{category}_{horizon}d'] = model
            
            print(f"Trained {category} {horizon}d model")
    
    # Save models
    for name, model in models.items():
        model.save_model(f'{output_path}/{name}.txt')
    
    # Save feature list
    joblib.dump(feature_cols, f'{output_path}/feature_cols.joblib')
    
    return models

class SpendPredictor:
    def __init__(self, model_path: str):
        self.models = {}
        self.feature_cols = joblib.load(f'{model_path}/feature_cols.joblib')
        
        for category in EXPENSE_CATEGORIES:
            for horizon in [7, 30]:
                model_name = f'{category}_{horizon}d'
                self.models[model_name] = lgb.Booster(
                    model_file=f'{model_path}/{model_name}.txt'
                )
    
    def predict(self, features: dict) -> dict:
        """Predict spend by category."""
        
        # Prepare feature vector
        X = pd.DataFrame([features])[self.feature_cols]
        
        results = {
            '7d': {},
            '30d': {}
        }
        
        for category in EXPENSE_CATEGORIES:
            for horizon in [7, 30]:
                model_name = f'{category}_{horizon}d'
                prediction = self.models[model_name].predict(X)[0]
                results[f'{horizon}d'][category] = max(0, prediction)
        
        # Add totals
        results['7d']['total'] = sum(results['7d'].values())
        results['30d']['total'] = sum(results['30d'].values())
        
        return results
```

---

## 4. Anomaly Detection Model

### Model Specification

| Attribute | Value |
|-----------|-------|
| Model Type | Isolation Forest + Statistical Rules |
| Task | Binary classification (anomaly/normal) |
| Threshold | Contamination = 0.01 (1% anomaly rate) |
| Latency Target | <30ms |

### Implementation

```python
# ml/models/anomaly_detector.py

from sklearn.ensemble import IsolationForest
import numpy as np
from dataclasses import dataclass
from typing import List, Optional
from enum import Enum

class AnomalyType(Enum):
    AMOUNT_OUTLIER = "amount_outlier"
    UNUSUAL_MERCHANT = "unusual_merchant"
    UNUSUAL_CATEGORY = "unusual_category"
    UNUSUAL_TIME = "unusual_time"
    UNUSUAL_LOCATION = "unusual_location"
    DUPLICATE_SUSPECTED = "duplicate_suspected"
    FIRST_TIME_MERCHANT = "first_time_merchant"

@dataclass
class AnomalyResult:
    is_anomaly: bool
    anomaly_score: float  # Higher = more anomalous
    anomaly_types: List[AnomalyType]
    explanation: str

class TransactionAnomalyDetector:
    def __init__(self, model_path: str):
        self.isolation_forest = IsolationForest(
            contamination=0.01,
            random_state=42,
            n_estimators=100
        )
        # Load pre-trained model
        # self.isolation_forest = joblib.load(f'{model_path}/isolation_forest.joblib')
        
        # Statistical thresholds
        self.amount_zscore_threshold = 3.0
        self.time_hour_threshold = [0, 5]  # Late night transactions
    
    def detect(
        self,
        transaction: dict,
        user_history: dict
    ) -> AnomalyResult:
        """Detect if a transaction is anomalous."""
        
        anomaly_types = []
        explanations = []
        scores = []
        
        amount = abs(transaction['amount'])
        category = transaction.get('category_id')
        merchant = transaction.get('merchant_name_normalized')
        hour = transaction.get('hour')
        
        # 1. Amount outlier detection
        category_stats = user_history.get('category_stats', {}).get(category, {})
        if category_stats:
            mean = category_stats.get('mean', 0)
            std = category_stats.get('std', 1)
            if std > 0:
                zscore = (amount - mean) / std
                if abs(zscore) > self.amount_zscore_threshold:
                    anomaly_types.append(AnomalyType.AMOUNT_OUTLIER)
                    explanations.append(
                        f"Amount ${amount:.2f} is {zscore:.1f} standard deviations "
                        f"from your usual {category} spending (avg ${mean:.2f})"
                    )
                    scores.append(min(1.0, abs(zscore) / 5))
        
        # 2. First-time merchant
        known_merchants = user_history.get('known_merchants', set())
        if merchant and merchant not in known_merchants:
            anomaly_types.append(AnomalyType.FIRST_TIME_MERCHANT)
            explanations.append(f"First transaction with {merchant}")
            scores.append(0.3)  # Lower score, just informational
        
        # 3. Unusual time
        if hour is not None:
            if self.time_hour_threshold[0] <= hour <= self.time_hour_threshold[1]:
                usual_hours = user_history.get('usual_transaction_hours', [8, 22])
                if hour < usual_hours[0] or hour > usual_hours[1]:
                    anomaly_types.append(AnomalyType.UNUSUAL_TIME)
                    explanations.append(f"Transaction at unusual hour ({hour}:00)")
                    scores.append(0.4)
        
        # 4. Unusual category for amount
        category_amount_ranges = user_history.get('category_amount_ranges', {})
        if category in category_amount_ranges:
            min_usual, max_usual = category_amount_ranges[category]
            if amount > max_usual * 2:
                anomaly_types.append(AnomalyType.UNUSUAL_CATEGORY)
                explanations.append(
                    f"${amount:.2f} is unusually high for {category} "
                    f"(usual range: ${min_usual:.2f} - ${max_usual:.2f})"
                )
                scores.append(0.5)
        
        # 5. Duplicate detection
        recent_transactions = user_history.get('recent_transactions', [])
        for recent in recent_transactions:
            if (recent['merchant_name_normalized'] == merchant and
                abs(recent['amount']) == amount and
                recent['id'] != transaction.get('id')):
                time_diff = abs((transaction.get('datetime') - recent.get('datetime')).total_seconds())
                if time_diff < 3600:  # Within 1 hour
                    anomaly_types.append(AnomalyType.DUPLICATE_SUSPECTED)
                    explanations.append(f"Possible duplicate of recent transaction")
                    scores.append(0.7)
                    break
        
        # Aggregate results
        is_anomaly = len(anomaly_types) > 0
        anomaly_score = max(scores) if scores else 0.0
        explanation = " | ".join(explanations) if explanations else "No anomalies detected"
        
        return AnomalyResult(
            is_anomaly=is_anomaly,
            anomaly_score=anomaly_score,
            anomaly_types=anomaly_types,
            explanation=explanation
        )
```

---

## 5. Cashflow Risk Scoring Model

### Model Specification

| Attribute | Value |
|-----------|-------|
| Model Type | Ensemble (LightGBM + Rules) |
| Output | Risk score 0-100 + risk level |
| Risk Levels | low (0-30), moderate (31-60), high (61-80), critical (81-100) |

### Implementation

```python
# ml/models/cashflow_risk_scorer.py

from dataclasses import dataclass
from typing import Dict, List
from enum import Enum
import numpy as np

class RiskLevel(Enum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"
    CRITICAL = "critical"

@dataclass
class CashflowRiskResult:
    score: int  # 0-100
    risk_level: RiskLevel
    factors: List[Dict]
    projected_shortfall: float
    days_until_shortfall: int
    recommendations: List[str]

class CashflowRiskScorer:
    def __init__(self):
        # Risk factor weights
        self.weights = {
            'balance_runway': 0.25,
            'income_volatility': 0.15,
            'expense_trend': 0.15,
            'upcoming_bills': 0.20,
            'savings_buffer': 0.15,
            'historical_overdrafts': 0.10
        }
    
    def score(
        self,
        current_balance: float,
        income_forecast: Dict,
        expense_forecast: Dict,
        upcoming_recurring: List[Dict],
        historical_features: Dict
    ) -> CashflowRiskResult:
        """Calculate cashflow risk score."""
        
        factors = []
        
        # 1. Balance runway (days of expenses covered)
        avg_daily_expense = expense_forecast.get('7d', {}).get('total', 0) / 7
        if avg_daily_expense > 0:
            runway_days = current_balance / avg_daily_expense
            balance_score = max(0, min(100, 100 - (runway_days * 3)))  # 30+ days = low risk
        else:
            balance_score = 0
        factors.append({
            'name': 'balance_runway',
            'score': balance_score,
            'detail': f'{runway_days:.0f} days of expenses covered'
        })
        
        # 2. Income volatility
        income_volatility = historical_features.get('income_volatility', 0)
        volatility_score = min(100, income_volatility * 200)  # 50%+ volatility = high risk
        factors.append({
            'name': 'income_volatility',
            'score': volatility_score,
            'detail': f'{income_volatility*100:.0f}% income volatility'
        })
        
        # 3. Expense trend
        expense_trend = historical_features.get('spend_trend_7d', 0)
        if expense_trend > 0:
            trend_score = min(100, expense_trend * 10)  # Increasing expenses = higher risk
        else:
            trend_score = 0
        factors.append({
            'name': 'expense_trend',
            'score': trend_score,
            'detail': f'{"Increasing" if expense_trend > 0 else "Stable/decreasing"} expenses'
        })
        
        # 4. Upcoming bills coverage
        upcoming_total = sum(r['average_amount'] for r in upcoming_recurring)
        if current_balance > 0 and upcoming_total > 0:
            coverage_ratio = current_balance / upcoming_total
            if coverage_ratio >= 2:
                bills_score = 0
            elif coverage_ratio >= 1:
                bills_score = 30
            elif coverage_ratio >= 0.5:
                bills_score = 60
            else:
                bills_score = 90
        else:
            bills_score = 0 if upcoming_total == 0 else 50
        factors.append({
            'name': 'upcoming_bills',
            'score': bills_score,
            'detail': f'${upcoming_total:.0f} in upcoming bills'
        })
        
        # 5. Savings buffer
        savings_rate = historical_features.get('savings_rate', 0)
        if savings_rate >= 0.2:
            savings_score = 0
        elif savings_rate >= 0.1:
            savings_score = 20
        elif savings_rate >= 0:
            savings_score = 40
        else:
            savings_score = 80
        factors.append({
            'name': 'savings_buffer',
            'score': savings_score,
            'detail': f'{savings_rate*100:.0f}% savings rate'
        })
        
        # 6. Historical overdrafts
        overdraft_count = historical_features.get('overdraft_count_90d', 0)
        overdraft_score = min(100, overdraft_count * 25)
        factors.append({
            'name': 'historical_overdrafts',
            'score': overdraft_score,
            'detail': f'{overdraft_count} overdrafts in past 90 days'
        })
        
        # Calculate weighted score
        total_score = sum(
            self.weights[f['name']] * f['score']
            for f in factors
        )
        total_score = int(min(100, max(0, total_score)))
        
        # Determine risk level
        if total_score <= 30:
            risk_level = RiskLevel.LOW
        elif total_score <= 60:
            risk_level = RiskLevel.MODERATE
        elif total_score <= 80:
            risk_level = RiskLevel.HIGH
        else:
            risk_level = RiskLevel.CRITICAL
        
        # Calculate projected shortfall
        projected_shortfall, days_until = self._calculate_shortfall(
            current_balance,
            income_forecast,
            expense_forecast,
            upcoming_recurring
        )
        
        # Generate recommendations
        recommendations = self._generate_recommendations(factors, risk_level)
        
        return CashflowRiskResult(
            score=total_score,
            risk_level=risk_level,
            factors=factors,
            projected_shortfall=projected_shortfall,
            days_until_shortfall=days_until,
            recommendations=recommendations
        )
    
    def _calculate_shortfall(
        self,
        balance: float,
        income_forecast: Dict,
        expense_forecast: Dict,
        upcoming_recurring: List
    ) -> tuple:
        """Calculate if/when balance goes negative."""
        
        # Simple 30-day simulation
        current = balance
        for day in range(1, 31):
            # Add daily income (averaged)
            daily_income = income_forecast.get('30d', {}).get('predicted_amount', 0) / 30
            current += daily_income
            
            # Subtract daily expenses
            daily_expense = expense_forecast.get('30d', {}).get('total', 0) / 30
            current -= daily_expense
            
            # Check upcoming bills
            for bill in upcoming_recurring:
                if bill.get('days_until', 999) == day:
                    current -= bill['average_amount']
            
            if current < 0:
                return abs(current), day
        
        return 0, -1  # No shortfall projected
    
    def _generate_recommendations(
        self,
        factors: List[Dict],
        risk_level: RiskLevel
    ) -> List[str]:
        """Generate actionable recommendations."""
        
        recommendations = []
        
        # Sort factors by score (highest risk first)
        sorted_factors = sorted(factors, key=lambda x: x['score'], reverse=True)
        
        for factor in sorted_factors[:3]:  # Top 3 risk factors
            if factor['name'] == 'balance_runway' and factor['score'] > 50:
                recommendations.append(
                    "Consider reducing discretionary spending this week to build a buffer"
                )
            elif factor['name'] == 'upcoming_bills' and factor['score'] > 50:
                recommendations.append(
                    "Review upcoming bills and prioritize essential payments"
                )
            elif factor['name'] == 'income_volatility' and factor['score'] > 50:
                recommendations.append(
                    "Build an emergency fund to smooth out income variations"
                )
            elif factor['name'] == 'expense_trend' and factor['score'] > 30:
                recommendations.append(
                    "Your expenses are trending up - review recent spending for cutback opportunities"
                )
        
        if risk_level == RiskLevel.CRITICAL:
            recommendations.insert(0, 
                "⚠️ Immediate attention needed: Your cashflow is at critical risk"
            )
        
        return recommendations
```

---

## 6. User Behavior Clustering

### Model Specification

| Attribute | Value |
|-----------|-------|
| Model Type | K-Means with PCA |
| Clusters | 6 user segments |
| Update Frequency | Weekly |

### Cluster Definitions

| Cluster | Name | Description |
|---------|------|-------------|
| 0 | Steady Savers | Regular income, consistent savings, low volatility |
| 1 | Gig Warriors | High income volatility, frequent small transactions |
| 2 | Paycheck-to-Paycheck | Low savings rate, high expense ratio |
| 3 | Big Spenders | High discretionary spending, above-average income |
| 4 | Cautious Planners | Low spending, high savings rate, risk-averse |
| 5 | Variable Earners | Mixed income sources, moderate volatility |

### Implementation

```python
# ml/models/user_clustering.py

from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
import numpy as np
import joblib

CLUSTER_NAMES = {
    0: "steady_savers",
    1: "gig_warriors",
    2: "paycheck_to_paycheck",
    3: "big_spenders",
    4: "cautious_planners",
    5: "variable_earners"
}

CLUSTER_DESCRIPTIONS = {
    "steady_savers": "Regular income with consistent savings habits",
    "gig_warriors": "Variable income from gig work, frequent transactions",
    "paycheck_to_paycheck": "Expenses closely match income each month",
    "big_spenders": "Higher discretionary spending patterns",
    "cautious_planners": "Conservative spending with strong savings focus",
    "variable_earners": "Multiple income sources with moderate variability"
}

class UserClusteringModel:
    def __init__(self, model_path: str = None):
        self.scaler = StandardScaler()
        self.pca = PCA(n_components=10)
        self.kmeans = KMeans(n_clusters=6, random_state=42)
        
        if model_path:
            self.load(model_path)
    
    def fit(self, features_df):
        """Train the clustering model."""
        
        # Feature columns for clustering
        feature_cols = [
            'avg_monthly_income',
            'income_volatility',
            'avg_monthly_spend',
            'savings_rate',
            'spend_volatility',
            'transaction_frequency',
            'discretionary_spend_ratio',
            'essential_spend_ratio',
            'income_frequency',
            'recurring_expense_ratio'
        ]
        
        X = features_df[feature_cols].values
        
        # Scale
        X_scaled = self.scaler.fit_transform(X)
        
        # PCA
        X_pca = self.pca.fit_transform(X_scaled)
        
        # Cluster
        self.kmeans.fit(X_pca)
        
        return self
    
    def predict(self, features: dict) -> dict:
        """Predict cluster for a user."""
        
        feature_vector = np.array([[
            features.get('avg_monthly_income', 0),
            features.get('income_volatility', 0),
            features.get('avg_monthly_spend', 0),
            features.get('savings_rate', 0),
            features.get('spend_volatility', 0),
            features.get('transaction_frequency', 0),
            features.get('discretionary_spend_ratio', 0),
            features.get('essential_spend_ratio', 0),
            features.get('income_frequency', 0),
            features.get('recurring_expense_ratio', 0)
        ]])
        
        # Transform
        X_scaled = self.scaler.transform(feature_vector)
        X_pca = self.pca.transform(X_scaled)
        
        # Predict
        cluster_id = self.kmeans.predict(X_pca)[0]
        
        # Calculate confidence (based on distance to centroid)
        distances = self.kmeans.transform(X_pca)[0]
        min_distance = distances[cluster_id]
        confidence = 1 / (1 + min_distance)
        
        cluster_name = CLUSTER_NAMES[cluster_id]
        
        return {
            'cluster_id': cluster_id,
            'cluster_name': cluster_name,
            'description': CLUSTER_DESCRIPTIONS[cluster_name],
            'confidence': float(confidence)
        }
    
    def save(self, path: str):
        """Save model artifacts."""
        joblib.dump({
            'scaler': self.scaler,
            'pca': self.pca,
            'kmeans': self.kmeans
        }, f'{path}/clustering_model.joblib')
    
    def load(self, path: str):
        """Load model artifacts."""
        artifacts = joblib.load(f'{path}/clustering_model.joblib')
        self.scaler = artifacts['scaler']
        self.pca = artifacts['pca']
        self.kmeans = artifacts['kmeans']
```

---

## 7. Sentiment & Distress Classification

### Model Specification

| Attribute | Value |
|-----------|-------|
| Model Type | Fine-tuned RoBERTa |
| Task | Multi-label classification |
| Classes | Sentiment (positive/neutral/negative) + Distress indicators |
| Latency Target | <150ms |

### Detailed Implementation

See [08-DISTRESS-DETECTION-SAFETY.md](./08-DISTRESS-DETECTION-SAFETY.md) for complete specification.

---

## Model Training Schedule

| Model | Training Frequency | Data Window | Trigger |
|-------|-------------------|-------------|---------|
| Transaction Categorizer | Monthly | All historical | New category added |
| Income Forecaster | Weekly | 1 year rolling | Scheduled |
| Spend Predictor | Weekly | 6 months rolling | Scheduled |
| Anomaly Detector | Daily | 90 days user-specific | Per transaction |
| Cashflow Risk Scorer | N/A (rule-based) | Real-time | On demand |
| User Clustering | Weekly | 90 days all users | Scheduled |
| Sentiment/Distress | Monthly | Labeled dataset | Model drift detected |

---

## Model Monitoring & Observability

### Metrics to Track

| Metric | Model | Alert Threshold |
|--------|-------|-----------------|
| Prediction latency p99 | All | >200ms |
| Error rate | All | >1% |
| Category distribution shift | Categorizer | KL divergence >0.1 |
| Forecast MAPE | Income/Spend | >20% |
| Anomaly rate | Anomaly Detector | >5% (false positive concern) |
| Distress detection rate | Sentiment | Monitor for trends |

---

*Next: [07-AGENT-ARCHITECTURE.md](./07-AGENT-ARCHITECTURE.md)*
