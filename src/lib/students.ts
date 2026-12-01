export type Student = {
  id: number;
  name: string;
  roll_no: string;
  email: string;
  phone: string;
  department: string;
  semester: number;
  created_at: string;
};

export const departments = ["Computer Science", "Software Engineering", "Electrical Engineering", "Business Administration", "Data Science", "Media & Communication"];

export function validateStudent(input: Record<string, unknown>) {
  const name = String(input.name ?? "").trim();
  const roll_no = String(input.roll_no ?? "").trim();
  const email = String(input.email ?? "").trim().toLowerCase();
  const phone = String(input.phone ?? "").trim();
  const department = String(input.department ?? "").trim();
  const semester = Number(input.semester);
  if (!name || !roll_no || !email || !phone || !department || !input.semester) return { error: "Please complete every field." };
  if (name.length > 120 || roll_no.length > 40 || email.length > 254 || phone.length > 20) return { error: "One or more fields exceed the allowed length." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  const phoneDigits = phone.replace(/\D/g, "").length;
  if (!/^\+?[0-9\s().-]{7,20}$/.test(phone) || phoneDigits < 7 || phoneDigits > 15) return { error: "Enter a valid phone number with 7–15 digits." };
  if (!Number.isInteger(semester) || semester < 1 || semester > 8) return { error: "Choose a semester from 1 to 8." };
  return { value: { name, roll_no, email, phone, department, semester } };
}
