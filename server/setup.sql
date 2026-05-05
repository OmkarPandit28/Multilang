-- Run this file to set up the database
-- psql -U postgres -d internhub -f setup.sql

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
  french_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS language_otps (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  otp_code VARCHAR(6) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '10 minutes'),
  is_used BOOLEAN NOT NULL DEFAULT FALSE,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS internships (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  company VARCHAR(100) NOT NULL,
  location VARCHAR(100),
  stipend VARCHAR(50),
  type VARCHAR(20) DEFAULT 'remote',
  duration VARCHAR(50),
  skills TEXT[],
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sample internship data
INSERT INTO internships (title, company, location, stipend, type, duration, skills, description) VALUES
('Frontend Developer Intern', 'TechCorp', 'Remote', '$800/mo', 'remote', '3 months', ARRAY['React','CSS','JavaScript'], 'Build modern UIs for our SaaS platform.'),
('Data Science Intern', 'DataHub', 'New York', '$1200/mo', 'onsite', '6 months', ARRAY['Python','ML','SQL'], 'Work on real ML pipelines and data analysis.'),
('Backend Engineer Intern', 'StartupXYZ', 'San Francisco', '$1000/mo', 'hybrid', '4 months', ARRAY['Node.js','PostgreSQL','Docker'], 'Design and build scalable REST APIs.'),
('UI/UX Design Intern', 'DesignStudio', 'Remote', '$600/mo', 'remote', '3 months', ARRAY['Figma','Sketch','Adobe XD'], 'Create beautiful user experiences.'),
('Mobile Developer Intern', 'AppWorks', 'Austin', '$900/mo', 'hybrid', '5 months', ARRAY['React Native','Swift','Kotlin'], 'Build cross-platform mobile apps.'),
('DevOps Intern', 'CloudBase', 'Seattle', '$1100/mo', 'onsite', '6 months', ARRAY['AWS','Kubernetes','CI/CD'], 'Automate deployments and infrastructure.')
ON CONFLICT DO NOTHING;
