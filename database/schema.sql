CREATE DATABASE scheme_platform;
USE scheme_platform;

CREATE TABLE schemes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  category VARCHAR(100),
  image_url TEXT,
  expiry_date DATE,
  min_age INT,
  max_age INT,
  gender VARCHAR(20),
  work_status VARCHAR(50),
  income_group VARCHAR(50),
  living_area VARCHAR(50),
  special_category VARCHAR(100),
  is_default BOOLEAN DEFAULT 0
);
