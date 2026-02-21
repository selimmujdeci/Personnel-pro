# Personnel Pro - Management System

Production-ready Personnel & Payroll Management System built with React, Node.js, and PostgreSQL.

## Features

- **Authentication**: Register, Login, JWT-based auth
- **Personnel Management**: CRUD operations with real-time updates
- **Attendance Tracking**: Full day, half day, double, overtime, off
- **Salary Calculation**: Automatic monthly salary computation
- **Cash Management**: Income/Expense tracking with balance
- **Project Management**: Create and manage projects (Premium feature)
- **Dashboard**: Real-time metrics and statistics
- **Premium System**: Free tier with limitations, Premium tier unlimited

## Tech Stack

**Backend:**
- Node.js + Express
- TypeScript
- PostgreSQL
- JWT Authentication
- Zod validation

**Frontend:**
- React 18
- TypeScript
- Zustand (State Management)
- Axios (HTTP Client)
- React Router

## Project Structure

```
personnel_pro/
├── server/                 # Backend
│   ├── src/
│   │   ├── db/            # Database setup
│   │   ├── middleware/    # Auth, error handling
│   │   ├── routes/        # API endpoints
│   │   ├── services/      # Business logic
│   │   ├── types/         # TypeScript types
│   │   ├── utils/         # JWT, helpers
│   │   └── index.ts       # Server entry
│   ├── package.json
│   └── tsconfig.json
│
├── client/                # Frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── store/         # Zustand store
│   │   ├── types/         # TypeScript types
│   │   ├── utils/         # API client
│   │   ├── App.tsx        # Main app
│   │   └── main.tsx       # Entry point
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- PostgreSQL 12+
- npm or yarn

### Backend Setup

1. Navigate to server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=personnel_pro
DB_USER=postgres
DB_PASSWORD=postgres
JWT_SECRET=your_secret_key
CORS_ORIGIN=http://localhost:5173
```

5. Run database migration:
```bash
npm run migrate
```

6. Start development server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

Visit `http://localhost:5173` in your browser.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Personnel
- `GET /api/personnel` - List all personnel
- `POST /api/personnel` - Create personnel
- `GET /api/personnel/:id` - Get personnel details
- `PUT /api/personnel/:id` - Update personnel
- `DELETE /api/personnel/:id` - Delete personnel

### Attendance
- `POST /api/attendance` - Record attendance
- `GET /api/attendance/:personnelId/:month` - Get monthly attendance
- `DELETE /api/attendance/:id` - Delete attendance

### Salary
- `POST /api/salary/calculate/:personnelId/:month` - Calculate salary
- `GET /api/salary/:personnelId/:month` - Get salary
- `GET /api/salary/history/:personnelId` - Get salary history
- `GET /api/salary/monthly-total/:month` - Get total salary

### Cash
- `POST /api/cash` - Add transaction
- `GET /api/cash` - List transactions
- `GET /api/cash/balance` - Get cash balance
- `DELETE /api/cash/:id` - Delete transaction

### Projects
- `GET /api/projects` - List projects
- `POST /api/projects` - Create project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Dashboard
- `GET /api/dashboard/metrics` - Get dashboard metrics

## Database Schema

### Users
- id (PK)
- email (UNIQUE)
- password_hash
- full_name
- is_premium
- created_at
- updated_at

### Personnel
- id (PK)
- user_id (FK)
- name
- position
- phone
- email
- monthly_salary
- is_active
- created_at
- updated_at

### Attendance
- id (PK)
- personnel_id (FK)
- attendance_date
- attendance_type (FULL, HALF, DOUBLE, OVERTIME, OFF)
- overtime_hours
- created_at
- updated_at

### Salary Calculations
- id (PK)
- personnel_id (FK)
- calculation_month
- daily_salary
- total_earned
- created_at

### Projects
- id (PK)
- user_id (FK)
- name
- description
- status (ACTIVE, COMPLETED, PAUSED)
- created_at
- updated_at

### Cash Transactions
- id (PK)
- user_id (FK)
- transaction_type (INCOME, EXPENSE)
- amount
- description
- transaction_date
- created_at

## Salary Calculation Logic

```
Daily Salary = Monthly Salary / 30

Attendance Value:
- FULL = 1 day
- HALF = 0.5 day
- DOUBLE = 2 days
- OVERTIME = (Daily Salary / 8) * overtime_hours
- OFF = 0 days

Total Earned = (Daily Salary * Total Days) + Overtime Earned
```

## Premium Features

**Free Tier:**
- Up to 5 personnel
- Up to 3 active projects
- Basic attendance tracking
- Salary calculations

**Premium Tier:**
- Unlimited personnel
- Unlimited projects
- Advanced reporting
- All features

## Build for Production

### Backend
```bash
cd server
npm run build
npm start
```

### Frontend
```bash
cd client
npm run build
npm run preview
```

## Testing

### Manual Testing Checklist

1. **Authentication**
   - Register new account
   - Login with credentials
   - Logout functionality
   - Token persistence

2. **Personnel**
   - Add personnel
   - List personnel
   - Update personnel
   - Delete personnel (with confirmation)

3. **Attendance**
   - Record attendance
   - View monthly attendance
   - Delete attendance
   - Salary auto-calculation

4. **Cash**
   - Add income transaction
   - Add expense transaction
   - View balance
   - Delete transaction

5. **Dashboard**
   - View metrics
   - Check calculations
   - Premium status

## Performance Optimization

- Reusable components (Modal, Form, Table)
- Centralized state management (Zustand)
- Database indexes on foreign keys
- API response caching
- Lazy loading for routes

## Error Handling

- Try-catch blocks in all services
- Validation with Zod
- Proper HTTP status codes
- User-friendly error messages
- Logging for debugging

## Security

- Password hashing with bcryptjs
- JWT token validation
- CORS enabled
- SQL injection prevention (parameterized queries)
- Input validation

## License

MIT

## Support

For issues or questions, please create an issue in the repository.
