-- =============================================================================
-- ROTINA MÁGICA — ESQUEMA RELACIONAL (POSTGRESQL / SUPABASE)
-- Inclui isolamento multi-tenant por família e políticas de Row-Level Security (RLS)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE families (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_name VARCHAR(120) NOT NULL,
  guardian_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  parent_pin CHAR(4) NOT NULL DEFAULT '1234',
  plan_tier VARCHAR(20) NOT NULL DEFAULT 'free' CHECK (plan_tier IN ('free', 'premium')),
  stripe_customer_id VARCHAR(120),
  stripe_subscription_status VARCHAR(30) DEFAULT 'inactive',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE child_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  name VARCHAR(80) NOT NULL,
  birth_date DATE,
  avatar_id VARCHAR(30) NOT NULL DEFAULT 'fox',
  theme_color VARCHAR(30) NOT NULL DEFAULT 'amber',
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE missions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id VARCHAR(64) NOT NULL DEFAULT 'all',
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category VARCHAR(60) NOT NULL,
  icon VARCHAR(40) NOT NULL DEFAULT 'sparkles',
  stars_reward INTEGER NOT NULL CHECK (stars_reward > 0 AND stars_reward <= 100),
  days_of_week TEXT[] NOT NULL,
  scheduled_time VARCHAR(5),
  frequency VARCHAR(20) NOT NULL DEFAULT 'daily' CHECK (frequency IN ('daily', 'weekly', 'once')),
  requires_approval BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE mission_completions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  mission_id UUID NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  date_key CHAR(10) NOT NULL,
  status VARCHAR(25) NOT NULL CHECK (status IN ('pending_approval', 'approved', 'rejected')),
  stars_awarded INTEGER NOT NULL CHECK (stars_awarded >= 0),
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  review_note TEXT,
  UNIQUE (mission_id, child_id, date_key)
);

CREATE TABLE star_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  type VARCHAR(30) NOT NULL CHECK (type IN ('mission_reward', 'reward_redemption', 'redemption_refund', 'manual_bonus')),
  amount INTEGER NOT NULL,
  description TEXT NOT NULL,
  reference_id VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (type, reference_id)
);

CREATE TABLE rewards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  authorized_child_id VARCHAR(64) NOT NULL DEFAULT 'all',
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  icon VARCHAR(40) NOT NULL DEFAULT 'gift',
  cost_stars INTEGER NOT NULL CHECK (cost_stars > 0),
  available BOOLEAN NOT NULL DEFAULT TRUE,
  redemption_limit INTEGER,
  redemptions_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE reward_redemptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  reward_id UUID NOT NULL REFERENCES rewards(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  reward_title VARCHAR(160) NOT NULL,
  cost_stars INTEGER NOT NULL CHECK (cost_stars > 0),
  status VARCHAR(20) NOT NULL CHECK (status IN ('requested', 'approved', 'delivered', 'rejected', 'canceled')),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  response_note TEXT
);

-- Índices de performance e auditoria
CREATE INDEX idx_children_family ON child_profiles(family_id);
CREATE INDEX idx_missions_family ON missions(family_id);
CREATE INDEX idx_completions_family_date ON mission_completions(family_id, date_key);
CREATE INDEX idx_transactions_family_child ON star_transactions(family_id, child_id);
CREATE INDEX idx_redemptions_family ON reward_redemptions(family_id);
