# Tourism Management System - Local Setup Guide

## 🚀 Quick Start with Local PostgreSQL

### Prerequisites
- Node.js (v18+)
- PostgreSQL installed locally
- Git (optional)

### Step 1: Install PostgreSQL
\`\`\`bash
# macOS
brew install postgresql
brew services start postgresql

# Ubuntu/Linux
sudo apt install postgresql postgresql-contrib
sudo service postgresql start

# Windows
# Download from https://www.postgresql.org/download/windows/
\`\`\`

### Step 2: Create Database
\`\`\`bash
# Create database as user 'shekhar'
createdb -U shekhar tourism_db

# Or connect to PostgreSQL and create manually
psql -U shekhar -h localhost
CREATE DATABASE tourism_db;
\q
\`\`\`

### Step 3: Clone/Download Project
\`\`\`bash
# Download from v0 or clone repository
cd tourism-management-system
\`\`\`

### Step 4: Install Dependencies
\`\`\`bash
npm install
\`\`\`

### Step 5: Environment Setup
Create `.env.local` file in root directory:
\`\`\`env
# Local PostgreSQL Database
POSTGRES_URL="postgresql://shekhar@localhost:5432/tourism_db"
POSTGRES_PRISMA_URL="postgresql://shekhar@localhost:5432/tourism_db?pgbouncer=true&connect_timeout=15"
POSTGRES_URL_NON_POOLING="postgresql://shekhar@localhost:5432/tourism_db"
POSTGRES_USER="shekhar"
POSTGRES_PASSWORD=""
POSTGRES_HOST="localhost"
POSTGRES_PORT="5432"
POSTGRES_DATABASE="tourism_db"

# Application Settings
NEXT_PUBLIC_BASE_URL="http://localhost:3000"

# Optional: Khalti Payment (for testing)
KHALTI_SECRET_KEY="test_secret_key_05bf95cc57244045b8df5fad06748dab"
\`\`\`

### Step 6: Setup Database Tables & Data
\`\`\`bash
npm run db:setup
\`\`\`

### Step 7: Start Development Server
\`\`\`bash
npm run dev
\`\`\`

### Step 8: Access Application
- **Main App**: http://localhost:3000
- **Setup Page**: http://localhost:3000/setup
- **Admin Dashboard**: http://localhost:3000/admin/dashboard

## 🔑 Login Credentials

**Admin User:**
- Email: `admin@tourism.com`
- Password: `admin123`

**Test Visitor:**
- Email: `visitor@example.com`
- Password: `visitor123`

## ✅ Features Included

- 🗄️ **Local PostgreSQL Integration**
- 🔐 **Authentication System** (Login required for bookings)
- 💳 **Payment Integration** (Khalti)
- 👨‍💼 **Admin Dashboard** (Manage destinations & bookings)
- 📱 **Responsive Design**
- 🔍 **Search & Filter**
- 📊 **Database Setup Page**

## 🛠️ Troubleshooting

### Database Connection Issues
1. Ensure PostgreSQL is running: `brew services start postgresql`
2. Check if database exists: `psql -U shekhar -l`
3. Verify user permissions: `psql -U shekhar -h localhost`

### Port Issues
If port 3000 is busy, use: `npm run dev -- -p 3001`

### Permission Issues
If you get permission errors:
\`\`\`bash
# Grant permissions to user
sudo -u postgres psql
GRANT ALL PRIVILEGES ON DATABASE tourism_db TO shekhar;
\q
\`\`\`

## 📝 Database Schema

The system creates these tables:
- `users` - User accounts (admin/visitor)
- `destinations` - Travel packages
- `bookings` - Customer bookings

All tables are created automatically when you run `npm run db:setup`.
