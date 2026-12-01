CREATE TABLE IF NOT EXISTS students (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  roll_no VARCHAR(40) NOT NULL UNIQUE,
  email VARCHAR(254) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  department VARCHAR(80) NOT NULL,
  semester SMALLINT NOT NULL CHECK (semester BETWEEN 1 AND 8),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS students_created_at_idx ON students (created_at DESC);

INSERT INTO students (name, roll_no, email, phone, department, semester) VALUES
  ('Ayesha Khan', 'CS-24-018', 'ayesha.khan@example.edu', '+92 300 123 4567', 'Computer Science', 4),
  ('Hamza Ali', 'SE-23-041', 'hamza.ali@example.edu', '+92 301 234 5678', 'Software Engineering', 6),
  ('Maham Raza', 'DS-25-006', 'maham.raza@example.edu', '+92 302 345 6789', 'Data Science', 2),
  ('Zain Ahmed', 'EE-24-029', 'zain.ahmed@example.edu', '+92 303 456 7890', 'Electrical Engineering', 4),
  ('Sara Malik', 'BA-22-015', 'sara.malik@example.edu', '+92 304 567 8901', 'Business Administration', 8),
  ('Daniyal Shah', 'CS-23-054', 'daniyal.shah@example.edu', '+92 305 678 9012', 'Computer Science', 6),
  ('Hira Javed', 'MC-24-011', 'hira.javed@example.edu', '+92 306 789 0123', 'Media & Communication', 4),
  ('Omar Siddiqui', 'SE-25-033', 'omar.siddiqui@example.edu', '+92 307 890 1234', 'Software Engineering', 2),
  ('Noor Fatima', 'DS-23-021', 'noor.fatima@example.edu', '+92 308 901 2345', 'Data Science', 6),
  ('Bilal Hussain', 'EE-22-038', 'bilal.hussain@example.edu', '+92 309 012 3456', 'Electrical Engineering', 8),
  ('Mina Tariq', 'BA-24-027', 'mina.tariq@example.edu', '+92 310 123 4567', 'Business Administration', 4),
  ('Aliya Farooq', 'MC-25-009', 'aliya.farooq@example.edu', '+92 311 234 5678', 'Media & Communication', 2)
ON CONFLICT DO NOTHING;
