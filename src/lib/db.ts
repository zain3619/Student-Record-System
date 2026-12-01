import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { Student } from "@/lib/students";

const sampleStudents = [
  ["Ayesha Khan", "CS-24-018", "ayesha.khan@example.edu", "+92 300 123 4567", "Computer Science", 4],
  ["Hamza Ali", "SE-23-041", "hamza.ali@example.edu", "+92 301 234 5678", "Software Engineering", 6],
  ["Maham Raza", "DS-25-006", "maham.raza@example.edu", "+92 302 345 6789", "Data Science", 2],
  ["Zain Ahmed", "EE-24-029", "zain.ahmed@example.edu", "+92 303 456 7890", "Electrical Engineering", 4],
  ["Sara Malik", "BA-22-015", "sara.malik@example.edu", "+92 304 567 8901", "Business Administration", 8],
  ["Daniyal Shah", "CS-23-054", "daniyal.shah@example.edu", "+92 305 678 9012", "Computer Science", 6],
  ["Hira Javed", "MC-24-011", "hira.javed@example.edu", "+92 306 789 0123", "Media & Communication", 4],
  ["Omar Siddiqui", "SE-25-033", "omar.siddiqui@example.edu", "+92 307 890 1234", "Software Engineering", 2],
  ["Noor Fatima", "DS-23-021", "noor.fatima@example.edu", "+92 308 901 2345", "Data Science", 6],
  ["Bilal Hussain", "EE-22-038", "bilal.hussain@example.edu", "+92 309 012 3456", "Electrical Engineering", 8],
  ["Mina Tariq", "BA-24-027", "mina.tariq@example.edu", "+92 310 123 4567", "Business Administration", 4],
  ["Aliya Farooq", "MC-25-009", "aliya.farooq@example.edu", "+92 311 234 5678", "Media & Communication", 2],
] as const;

let localDatabase: DatabaseSync | undefined;
let neonInitialized = false;
function getLocalDatabase() {
  if (localDatabase) return localDatabase;
  const directory = path.join(process.cwd(), "data");
  mkdirSync(directory, { recursive: true });
  const database = new DatabaseSync(path.join(directory, "students.sqlite"));
  database.exec(`CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    roll_no TEXT NOT NULL COLLATE NOCASE UNIQUE,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    phone TEXT NOT NULL,
    department TEXT NOT NULL,
    semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 8),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
  const count = (database.prepare("SELECT COUNT(*) AS count FROM students").get() as { count: number }).count;
  if (count === 0) {
    const insert = database.prepare("INSERT INTO students (name, roll_no, email, phone, department, semester) VALUES (?, ?, ?, ?, ?, ?)");
    for (const student of sampleStudents) insert.run(...student);
  }
  localDatabase = database;
  return database;
}

export async function listStudents(): Promise<Student[]> {
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    await initializeNeon(sql);
    return await sql`SELECT id, name, roll_no, email, phone, department, semester, created_at FROM students ORDER BY created_at DESC` as Student[];
  }
  return getLocalDatabase().prepare("SELECT id, name, roll_no, email, phone, department, semester, created_at FROM students ORDER BY id DESC").all() as Student[];
}

export async function createStudent(input: Omit<Student, "id" | "created_at">): Promise<Student> {
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    await initializeNeon(sql);
    const [student] = await sql`INSERT INTO students (name, roll_no, email, phone, department, semester) VALUES (${input.name}, ${input.roll_no}, ${input.email}, ${input.phone}, ${input.department}, ${input.semester}) RETURNING id, name, roll_no, email, phone, department, semester, created_at`;
    return student as Student;
  }
  const database = getLocalDatabase();
  const result = database.prepare("INSERT INTO students (name, roll_no, email, phone, department, semester) VALUES (?, ?, ?, ?, ?, ?)").run(input.name, input.roll_no, input.email, input.phone, input.department, input.semester);
  return database.prepare("SELECT id, name, roll_no, email, phone, department, semester, created_at FROM students WHERE id = ?").get(Number(result.lastInsertRowid)) as Student;
}

async function initializeNeon(sql: NeonQueryFunction<false, false>) {
  if (neonInitialized) return;
  await sql`CREATE TABLE IF NOT EXISTS students (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    roll_no VARCHAR(40) NOT NULL UNIQUE,
    email VARCHAR(254) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    department VARCHAR(80) NOT NULL,
    semester SMALLINT NOT NULL CHECK (semester BETWEEN 1 AND 8),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS students_created_at_idx ON students (created_at DESC)`;
  for (const [name, rollNo, email, phone, department, semester] of sampleStudents) {
    await sql`INSERT INTO students (name, roll_no, email, phone, department, semester) VALUES (${name}, ${rollNo}, ${email}, ${phone}, ${department}, ${semester}) ON CONFLICT DO NOTHING`;
  }
  neonInitialized = true;
}
