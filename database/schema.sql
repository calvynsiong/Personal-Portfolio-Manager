-- Canadian Portfolio Tracker Database Schema
-- PostgreSQL Database

-- Create extension for UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  google_id VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  profile_picture_url TEXT,
  birth_year INTEGER,
  first_contribution_year INTEGER,
  annual_income DECIMAL(12,2),
  pension_adjustment DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Accounts table
CREATE TABLE accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  broker VARCHAR(255) NOT NULL,
  account_type VARCHAR(50) NOT NULL CHECK (account_type IN ('TFSA', 'RRSP', 'FHSA', 'Non-Registered')),
  balance DECIMAL(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Holdings table
CREATE TABLE holdings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  symbol VARCHAR(10) NOT NULL,
  shares DECIMAL(12,4) NOT NULL,
  average_price DECIMAL(12,4) NOT NULL,
  current_price DECIMAL(12,4),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Contribution transactions table (for tracking contributions/withdrawals)
CREATE TABLE contribution_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('contribution', 'withdrawal')),
  amount DECIMAL(12,2) NOT NULL,
  transaction_date DATE NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Stock prices cache table (for caching stock price data)
CREATE TABLE stock_prices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  symbol VARCHAR(10) NOT NULL,
  price DECIMAL(12,4) NOT NULL,
  currency VARCHAR(3) DEFAULT 'CAD',
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(symbol)
);

-- Create indexes for better performance
CREATE INDEX idx_users_google_id ON users(google_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_accounts_user_id ON accounts(user_id);
CREATE INDEX idx_accounts_type ON accounts(account_type);
CREATE INDEX idx_holdings_account_id ON holdings(account_id);
CREATE INDEX idx_holdings_symbol ON holdings(symbol);
CREATE INDEX idx_contribution_transactions_account_id ON contribution_transactions(account_id);
CREATE INDEX idx_contribution_transactions_date ON contribution_transactions(transaction_date);
CREATE INDEX idx_stock_prices_symbol ON stock_prices(symbol);
CREATE INDEX idx_stock_prices_updated ON stock_prices(last_updated);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_accounts_updated_at BEFORE UPDATE ON accounts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_holdings_updated_at BEFORE UPDATE ON holdings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample TFSA contribution room data (historical limits)
-- This could be used for validation
CREATE TABLE tfsa_limits (
  year INTEGER PRIMARY KEY,
  annual_limit DECIMAL(8,2) NOT NULL
);

INSERT INTO tfsa_limits (year, annual_limit) VALUES
(2009, 5000.00),
(2010, 5000.00),
(2011, 5000.00),
(2012, 5000.00),
(2013, 5500.00),
(2014, 5500.00),
(2015, 10000.00),
(2016, 5500.00),
(2017, 5500.00),
(2018, 5500.00),
(2019, 6000.00),
(2020, 6000.00),
(2021, 6000.00),
(2022, 6000.00),
(2023, 6500.00),
(2024, 7000.00),
(2025, 7000.00);

-- Views for easier querying

-- Portfolio summary view
CREATE VIEW portfolio_summary AS
SELECT 
  u.id as user_id,
  u.name as user_name,
  COUNT(DISTINCT a.id) as total_accounts,
  COUNT(h.id) as total_holdings,
  COALESCE(SUM(a.balance), 0) as total_balance,
  COALESCE(SUM(h.shares * COALESCE(h.current_price, h.average_price)), 0) as total_holdings_value
FROM users u
LEFT JOIN accounts a ON u.id = a.user_id
LEFT JOIN holdings h ON a.id = h.account_id
GROUP BY u.id, u.name;

-- Account summary view
CREATE VIEW account_summary AS
SELECT 
  a.*,
  COUNT(h.id) as holdings_count,
  COALESCE(SUM(h.shares * COALESCE(h.current_price, h.average_price)), 0) as holdings_value,
  (a.balance + COALESCE(SUM(h.shares * COALESCE(h.current_price, h.average_price)), 0)) as total_account_value
FROM accounts a
LEFT JOIN holdings h ON a.id = h.account_id
GROUP BY a.id, a.user_id, a.name, a.broker, a.account_type, a.balance, a.created_at, a.updated_at;
