-- schema.sql - AlgoJournal Database Setup
-- Run this file in MySQL before starting the server

CREATE DATABASE IF NOT EXISTS algotracker;
USE algotracker;

CREATE TABLE IF NOT EXISTS users (
    id   INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS problems (
    id             INT PRIMARY KEY AUTO_INCREMENT,
    user_id        INT,
    title          VARCHAR(255),
    platform       VARCHAR(50),
    problem_number VARCHAR(50),
    link           TEXT,
    difficulty     VARCHAR(20),
    topics         TEXT,
    time_taken     INT,
    confidence     VARCHAR(20),
    notes          TEXT,
    date_solved    DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert default user (required before adding problems)
INSERT INTO users (name) VALUES ('Your Name')
ON DUPLICATE KEY UPDATE name = name;
