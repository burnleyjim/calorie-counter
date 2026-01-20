/*
  # Create Calorie/Points Tracker Tables

  ## Overview
  Creates a multi-user calorie and points tracking application where each user has their own private data.
  Points are calculated as calories / 100, rounded to nearest 0.5 for simplified tracking.

  ## New Tables

  ### `users`
  - `id` (uuid, primary key) - Links to auth.users
  - `email` (text, unique, not null) - User email
  - `username` (text) - Display name
  - `daily_points_goal` (integer, default 20) - Daily points budget
  - `created_at` (timestamp) - Account creation timestamp

  ### `foods`
  - `id` (uuid, primary key) - Unique food identifier
  - `user_id` (uuid, foreign key) - Owner of this food item
  - `name` (text, not null) - Food name
  - `calories` (integer, not null) - Calories per serving
  - `points` (real, not null) - Calculated points (calories / 100, rounded to 0.5)
  - `protein` (real) - Protein in grams
  - `carbs` (real) - Carbohydrates in grams
  - `fat` (real) - Fat in grams
  - `serving_size` (text) - Serving description
  - `is_custom` (boolean, default true) - Whether user created this food
  - `created_at` (timestamp) - Creation timestamp

  ### `food_logs`
  - `id` (uuid, primary key) - Unique log entry identifier
  - `user_id` (uuid, foreign key) - Owner of this log entry
  - `food_id` (uuid, foreign key, nullable) - Reference to food item
  - `food_name` (text, not null) - Denormalized food name for history
  - `calories` (integer, not null) - Calories logged
  - `points` (real, not null) - Points logged
  - `protein` (real) - Protein logged
  - `carbs` (real) - Carbs logged
  - `fat` (real) - Fat logged
  - `serving_size` (text) - Serving size logged
  - `servings` (real, default 1) - Number of servings
  - `log_date` (date, not null) - Date of log entry (YYYY-MM-DD)
  - `created_at` (timestamp) - Entry creation timestamp

  ## Security

  ### Row Level Security (RLS)
  All tables have RLS enabled with policies ensuring:
  - Users can only view their own data
  - Users can only insert their own data
  - Users can only update their own data
  - Users can only delete their own data

  ### Authentication
  All policies require authentication and check that `auth.uid()` matches the `user_id` or `id` field.

  ## Notes
  1. Food data is denormalized in logs to preserve history even if foods are modified/deleted
  2. Foreign key on food_id uses SET NULL to maintain log history
  3. All tables use CASCADE delete on user_id for data cleanup
  4. Points calculation: `ROUND((calories / 100.0) * 2) / 2` for 0.5 precision
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  username text,
  daily_points_goal integer NOT NULL DEFAULT 20,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create foods table
CREATE TABLE IF NOT EXISTS foods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  calories integer NOT NULL,
  points real NOT NULL,
  protein real DEFAULT 0,
  carbs real DEFAULT 0,
  fat real DEFAULT 0,
  serving_size text DEFAULT '1 serving',
  is_custom boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create food_logs table
CREATE TABLE IF NOT EXISTS food_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  food_id uuid REFERENCES foods(id) ON DELETE SET NULL,
  food_name text NOT NULL,
  calories integer NOT NULL,
  points real NOT NULL,
  protein real DEFAULT 0,
  carbs real DEFAULT 0,
  fat real DEFAULT 0,
  serving_size text DEFAULT '1 serving',
  servings real NOT NULL DEFAULT 1,
  log_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_foods_user_id ON foods(user_id);
CREATE INDEX IF NOT EXISTS idx_foods_name ON foods(name);
CREATE INDEX IF NOT EXISTS idx_food_logs_user_id ON food_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_food_logs_log_date ON food_logs(log_date);
CREATE INDEX IF NOT EXISTS idx_food_logs_user_date ON food_logs(user_id, log_date);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for foods table
CREATE POLICY "Users can view own foods"
  ON foods FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own foods"
  ON foods FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own foods"
  ON foods FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own foods"
  ON foods FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for food_logs table
CREATE POLICY "Users can view own food logs"
  ON food_logs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own food logs"
  ON food_logs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own food logs"
  ON food_logs FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own food logs"
  ON food_logs FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
