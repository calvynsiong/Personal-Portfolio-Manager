# Canadian Portfolio Tracker

A React Native mobile application for tracking Canadian investment portfolios with automatic calculation of TFSA, RRSP, and FHSA contribution limits.

## 🚀 Features

### Core Functionality
- **Multi-Account Support**: Track TFSA, RRSP, FHSA, and Non-Registered accounts
- **Portfolio Management**: Add and manage stock holdings across multiple accounts
- **Canadian Tax Calculations**: Automatic calculation of contribution room for tax-advantaged accounts
- **Real-time Portfolio Tracking**: Monitor your portfolio value and performance
- **Google Authentication**: Secure login with Google OAuth 2.0

### Account Types Supported
- **TFSA (Tax-Free Savings Account)**: Automatic contribution room calculation based on birth year
- **RRSP (Registered Retirement Savings Plan)**: Contribution limits based on income and pension adjustment
- **FHSA (First Home Savings Account)**: Track your first home savings contributions
- **Non-Registered**: Regular investment accounts

### Canadian-Specific Features
- Historical TFSA contribution room calculation (2009-2025)
- RRSP contribution room based on 18% of previous year's income
- Pension adjustment support for RRSP calculations
- Canadian dollar formatting and calculations

## 🛠 Technology Stack

### Frontend (React Native)
- **Framework**: React Native with Expo
- **Language**: TypeScript
- **State Management**: Redux Toolkit
- **Navigation**: React Navigation
- **Authentication**: Google OAuth with React Native Google Signin
- **Storage**: AsyncStorage for local data persistence

### Backend (Node.js)
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT tokens with Google OAuth verification
- **Security**: Helmet, CORS, Rate limiting
- **Validation**: Joi for request validation

### Database
- **Primary**: PostgreSQL
- **ORM**: Prisma
- **Features**: UUID primary keys, automatic timestamps, indexes for performance

## 📁 Project Structure

```
CanadianPortfolioTracker/
├── frontend/                    # React Native app
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── screens/           # App screens
│   │   ├── navigation/        # Navigation setup
│   │   ├── services/          # API calls and authentication
│   │   ├── utils/             # Helper functions and calculators
│   │   ├── store/             # Redux store and slices
│   │   └── types/             # TypeScript type definitions
│   ├── package.json
│   └── App.tsx
├── backend/                     # Node.js Express API
│   ├── src/
│   │   ├── controllers/       # Route handlers
│   │   ├── middleware/        # Auth, validation, etc.
│   │   ├── models/            # Database models/schemas
│   │   ├── routes/            # API routes
│   │   ├── services/          # Business logic
│   │   ├── utils/             # Helper functions
│   │   └── config/            # Database and auth config
│   ├── package.json
│   └── server.ts
├── database/                    # Database setup and migrations
│   ├── migrations/            # Database schema changes
│   ├── seeds/                 # Sample data
│   └── schema.sql             # Initial database schema
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database
- Expo CLI (for React Native development)
- Google OAuth credentials

### 1. Clone the Repository
```bash
git clone <repository-url>
cd CanadianPortfolioTracker
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install frontend and backend dependencies
npm run install:all
```

### 3. Database Setup

#### Option A: Local PostgreSQL
1. Install PostgreSQL locally
2. Create a new database:
```sql
CREATE DATABASE portfolio_tracker;
```
3. Run the schema:
```bash
psql -d portfolio_tracker -f database/schema.sql
```

#### Option B: Cloud Database (Recommended)
Use a cloud PostgreSQL service like:
- [Supabase](https://supabase.com) (Free tier available)
- [Railway](https://railway.app) (Free tier available)
- [AWS RDS](https://aws.amazon.com/rds/)

### 4. Environment Configuration

#### Backend Configuration
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your values:
```env
DATABASE_URL=postgresql://username:password@localhost:5432/portfolio_tracker
JWT_SECRET=your_super_secret_jwt_key
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

#### Frontend Configuration
```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env` with your values:
```env
EXPO_PUBLIC_API_BASE_URL=http://localhost:3000/api
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_google_web_client_id
```

### 5. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Create OAuth 2.0 credentials:
   - **Application type**: Web application
   - **Authorized redirect URIs**: Your backend URL
   - **Authorized JavaScript origins**: Your frontend URL

5. For React Native, also create:
   - **Application type**: Android/iOS (depending on your target)

### 6. Start the Application

#### Development Mode
```bash
# Start both frontend and backend
npm run dev

# Or start individually:
npm run dev:backend  # Starts backend on port 3000
npm run dev:frontend # Starts Expo dev server
```

#### Backend Only
```bash
cd backend
npm run dev
```

#### Frontend Only
```bash
cd frontend
npm start
```

## 📱 App Usage

### First Time Setup
1. Open the app and sign in with Google
2. Complete the onboarding process by entering:
   - Birth year (for TFSA calculation)
   - First contribution year (optional)
   - Annual income (for RRSP calculation)
   - Pension adjustment (if applicable)

### Adding Accounts
1. Navigate to the "Accounts" tab
2. Tap "Add Account"
3. Select account type (TFSA, RRSP, FHSA, Non-Registered)
4. Enter account details (name, broker, initial balance)

### Adding Holdings
1. Navigate to the "Holdings" tab
2. Tap "Add Holding"
3. Select the account
4. Enter stock symbol, shares, and average price

### Viewing Contribution Limits
1. Navigate to the "Limits" tab
2. View your calculated contribution room for:
   - TFSA (based on birth year and contribution history)
   - RRSP (based on income and pension adjustment)
   - FHSA (annual and lifetime limits)

## 🔒 Security Features

- **Google OAuth 2.0**: Secure authentication
- **JWT Tokens**: Stateless authentication with expiration
- **Rate Limiting**: Protection against API abuse
- **Input Validation**: All inputs validated on backend
- **HTTPS**: Secure communication (in production)
- **Helmet**: Security headers for Express.js
- **CORS**: Configured for specific origins

## 📡 API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/api/auth/google` | Google OAuth login | No |
| `POST` | `/api/auth/logout` | Logout user | No |
| `GET` | `/api/auth/me` | Get current user info | Yes |

#### Google OAuth Login
```json
POST /api/auth/google
Content-Type: application/json

{
  "idToken": "google_id_token_here"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "uuid",
      "googleId": "google_user_id",
      "email": "user@example.com",
      "name": "John Doe",
      "profilePictureUrl": "https://...",
      "birthYear": 1990,
      "firstContributionYear": 2015,
      "annualIncome": 75000,
      "pensionAdjustment": 0,
      "createdAt": "2025-01-01T00:00:00.000Z",
      "updatedAt": "2025-01-01T00:00:00.000Z"
    }
  }
}
```

### User Management Routes (`/api/users`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/api/users/profile` | Get user profile | Yes |
| `PUT` | `/api/users/profile` | Update user profile | Yes |
| `DELETE` | `/api/users/account` | Delete user account | Yes |

#### Update User Profile
```json
PUT /api/users/profile
Authorization: Bearer jwt_token_here
Content-Type: application/json

{
  "name": "John Doe",
  "birthYear": 1990,
  "firstContributionYear": 2015,
  "annualIncome": 80000,
  "pensionAdjustment": 2000
}
```

### Account Management Routes (`/api/accounts`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/api/accounts` | Get all user accounts | Yes |
| `POST` | `/api/accounts` | Create new account | Yes |
| `PUT` | `/api/accounts/:id` | Update account | Yes |
| `DELETE` | `/api/accounts/:id` | Delete account | Yes |

#### Create Account
```json
POST /api/accounts
Authorization: Bearer jwt_token_here
Content-Type: application/json

{
  "name": "My TFSA",
  "broker": "Questrade",
  "accountType": "TFSA",
  "balance": 25000.50
}
```

**Valid Account Types:**
- `TFSA` - Tax-Free Savings Account
- `RRSP` - Registered Retirement Savings Plan
- `FHSA` - First Home Savings Account
- `Non-Registered` - Taxable investment account

### Holdings Management Routes (`/api/holdings`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/api/holdings` | Get all user holdings | Yes |
| `GET` | `/api/holdings/account/:accountId` | Get holdings for specific account | Yes |
| `POST` | `/api/holdings` | Create new holding | Yes |
| `PUT` | `/api/holdings/:id` | Update holding | Yes |
| `DELETE` | `/api/holdings/:id` | Delete holding | Yes |

#### Create Holding
```json
POST /api/holdings
Authorization: Bearer jwt_token_here
Content-Type: application/json

{
  "accountId": "account_uuid_here",
  "symbol": "AAPL",
  "companyName": "Apple Inc.",
  "shares": 100,
  "averagePrice": 150.25,
  "currentPrice": 155.00
}
```

### Canadian Tax Calculations Routes (`/api/calculations`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/api/calculations/tfsa-room` | Calculate TFSA contribution room | Yes |
| `GET` | `/api/calculations/rrsp-room` | Calculate RRSP contribution room | Yes |
| `GET` | `/api/calculations/fhsa-room` | Calculate FHSA contribution room | Yes |
| `GET` | `/api/calculations/portfolio-summary` | Get portfolio summary | Yes |

#### TFSA Contribution Room Response
```json
GET /api/calculations/tfsa-room
Authorization: Bearer jwt_token_here

{
  "success": true,
  "data": {
    "totalRoom": 88000,
    "usedRoom": 45000,
    "availableRoom": 43000,
    "eligibilityStartYear": 2009,
    "firstContributionYear": 2015,
    "currentYearLimit": 7000
  }
}
```

#### RRSP Contribution Room Response
```json
GET /api/calculations/rrsp-room
Authorization: Bearer jwt_token_here

{
  "success": true,
  "data": {
    "annualIncome": 75000,
    "calculatedLimit": 13500,
    "pensionAdjustment": 2000,
    "availableRoom": 11500,
    "currentContributions": 25000,
    "maxAnnualLimit": 29210
  }
}
```

#### FHSA Contribution Room Response
```json
GET /api/calculations/fhsa-room
Authorization: Bearer jwt_token_here

{
  "success": true,
  "data": {
    "annualLimit": 8000,
    "lifetimeLimit": 40000,
    "currentContributions": 12000,
    "remainingLifetimeRoom": 28000,
    "availableThisYear": 8000
  }
}
```

#### Portfolio Summary Response
```json
GET /api/calculations/portfolio-summary
Authorization: Bearer jwt_token_here

{
  "success": true,
  "data": {
    "totalValue": 125000.50,
    "totalCost": 120000.00,
    "totalGainLoss": 5000.50,
    "totalGainLossPercent": 4.17,
    "breakdown": {
      "TFSA": {
        "value": 45000.25,
        "cost": 43000.00,
        "count": 2
      },
      "RRSP": {
        "value": 65000.00,
        "cost": 62000.00,
        "count": 1
      },
      "FHSA": {
        "value": 8000.00,
        "cost": 8000.00,
        "count": 1
      },
      "Non-Registered": {
        "value": 7000.25,
        "cost": 7000.00,
        "count": 1
      }
    },
    "accountCount": 5
  }
}
```

### Error Responses

All endpoints return standardized error responses:

```json
{
  "success": false,
  "error": "Error message description"
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/missing token)
- `404` - Not Found
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

### Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer your_jwt_token_here
```

Tokens are obtained through the Google OAuth login endpoint and are valid for 7 days.

### Rate Limiting

API endpoints are rate-limited to 100 requests per 15-minute window per IP address.

## 🧮 Canadian Tax Calculations

### TFSA Contribution Room
- Based on birth year (eligible at 18)
- Historical limits from 2009-2025
- Accounts for unused room from previous years

### RRSP Contribution Room
- 18% of previous year's earned income
- Maximum annual limit (updated yearly)
- Minus pension adjustment from employer

### FHSA Limits
- $8,000 annual contribution limit
- $40,000 lifetime contribution limit

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

### Run All Tests
```bash
npm run test
```

## 🚀 Deployment

### Backend Deployment (Railway/Heroku)
1. Set up environment variables
2. Configure database connection
3. Deploy using platform-specific instructions

### Frontend Deployment
```bash
cd frontend
expo build:android  # For Android
expo build:ios      # For iOS
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⚠️ Disclaimer

This application is for informational purposes only and should not be considered as financial advice. Always consult with a qualified financial advisor for investment decisions. The contribution room calculations are based on publicly available information and may not reflect your actual contribution room. Verify with the Canada Revenue Agency (CRA) for official contribution limits.

## 📞 Support

For support, please open an issue on GitHub or contact [your-email@example.com].

## 🔄 Changelog

### v1.0.0 (Current)
- Initial release
- Google OAuth authentication
- TFSA, RRSP, FHSA account support
- Portfolio tracking and management
- Canadian contribution room calculations
- Real-time portfolio value tracking

## 🗺️ Roadmap

### v1.1.0 (Planned)
- [ ] Real-time stock price integration
- [ ] Portfolio performance charts
- [ ] Export functionality (PDF/CSV)
- [ ] Push notifications for portfolio updates

### v1.2.0 (Planned)
- [ ] Dividend tracking
- [ ] Tax loss harvesting suggestions
- [ ] Asset allocation analysis
- [ ] Multi-currency support

### v2.0.0 (Future)
- [ ] Web application
- [ ] Advanced portfolio analytics
- [ ] Social features (share portfolios)
- [ ] AI-powered investment insights
