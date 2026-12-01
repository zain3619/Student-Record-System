import StudentDashboard from "@/components/StudentDashboard";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/session";

export default async function Dashboard() {
  if (!await isAuthenticated(await cookies())) redirect("/");
  return <StudentDashboard />;
}
