-- =====================================================
-- Freedom List App - Supabase Database Setup
-- =====================================================
-- Run this SQL in your Supabase SQL Editor to set up the database
-- Instructions: Supabase Dashboard → SQL Editor → New Query → Paste & Run

-- =====================================================
-- STEP 1: Create Tables
-- =====================================================

-- Create the lists table
CREATE TABLE lists (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create the items table
CREATE TABLE items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    list_id UUID REFERENCES lists(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    text TEXT NOT NULL,
    position INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- STEP 2: Create Indexes for Better Performance
-- =====================================================

CREATE INDEX idx_lists_user_id ON lists(user_id);
CREATE INDEX idx_items_list_id ON items(list_id);
CREATE INDEX idx_items_user_id ON items(user_id);
CREATE INDEX idx_items_position ON items(position);

-- =====================================================
-- STEP 3: Enable Row Level Security (RLS)
-- =====================================================

ALTER TABLE lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- STEP 4: Create RLS Policies for Lists Table
-- =====================================================

-- Users can only view their own lists
CREATE POLICY "Users can view their own lists"
    ON lists FOR SELECT
    USING (auth.uid() = user_id);

-- Users can only insert their own lists
CREATE POLICY "Users can insert their own lists"
    ON lists FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can only update their own lists
CREATE POLICY "Users can update their own lists"
    ON lists FOR UPDATE
    USING (auth.uid() = user_id);

-- Users can only delete their own lists
CREATE POLICY "Users can delete their own lists"
    ON lists FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- STEP 5: Create RLS Policies for Items Table
-- =====================================================

-- Users can only view their own items
CREATE POLICY "Users can view their own items"
    ON items FOR SELECT
    USING (auth.uid() = user_id);

-- Users can only insert their own items
CREATE POLICY "Users can insert their own items"
    ON items FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can only update their own items
CREATE POLICY "Users can update their own items"
    ON items FOR UPDATE
    USING (auth.uid() = user_id);

-- Users can only delete their own items
CREATE POLICY "Users can delete their own items"
    ON items FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- Setup Complete!
-- =====================================================
-- You can now use the Freedom List App
-- Next steps:
-- 1. Update config.js with your Supabase credentials
-- 2. Open index.html in a browser
-- 3. Sign up and start creating lists!
