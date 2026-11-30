-- MySQL schema derived from Models/Article.mysql.js and Models/User.mysql.js
CREATE DATABASE IF NOT EXISTS blog3bci CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE blog3bci;

CREATE TABLE IF NOT EXISTS article (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255),
    content TEXT,
    date DATE
);

CREATE TABLE IF NOT EXISTS user (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50)
);
