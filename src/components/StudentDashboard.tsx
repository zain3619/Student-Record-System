"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { ArrowDownUp, ArrowDown, ArrowUp, BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, Clipboard, Download, FileDown, FileSpreadsheet, GraduationCap, LayoutDashboard, ListFilter, LoaderCircle, Plus, Printer, Search, ShieldCheck, Users, X, LogOut } from "lucide-react";
import type { Student } from "@/lib/students";
import { departments } from "@/lib/students";

const emptyForm = { name: "", roll_no: "", email: "", phone: "", department: "", semester: "" };
type FormValues = typeof emptyForm;
type DashboardView = "overview" | "students" | "departments";
type Toast = { kind: "success" | "error"; text: string } | null;
const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
const colors = ["lilac", "mint", "peach", "sky", "rose", "lime"];

function StudentForm({ onCreated, onClose }: { onCreated: (student: Student) => void; onClose: () => void }) {
  const [values, setValues] = useState<FormValues>(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const update = (field: keyof FormValues, value: string) => setValues((current) => ({ ...current, [field]: value }));
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    const email = values.email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Please enter a valid email address.");
    const phone = values.phone.trim(); const phoneDigits = phone.replace(/\D/g, "").length;
    if (!/^\+?[0-9\s().-]{7,20}$/.test(phone) || phoneDigits < 7 || phoneDigits > 15) return setError("Please enter a valid phone number with 7–15 digits.");
    setSaving(true);
    try {
      const response = await fetch("/api/students", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const result = await readResponse(response);
      if (!response.ok) throw new Error(result.error ?? "Unable to add student.");
      onCreated(result.student as Student);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to add student."); }
    finally { setSaving(false); }
  }

  return <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <motion.section className="form-modal" initial={{ opacity: 0, y: 22, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16 }} transition={{ type: "spring", damping: 24, stiffness: 250 }} aria-labelledby="form-title">
      <div className="modal-top"><div className="modal-icon"><GraduationCap size={23} /></div><button className="icon-button" onClick={onClose} aria-label="Close form"><X size={19} /></button></div>
      <span className="eyebrow">STUDENT DIRECTORY</span><h2 id="form-title">Add a student</h2><p className="modal-intro">Enter the student details below.</p>
      <form onSubmit={submit}>
        <label className="field full"><span>Full name</span><input required maxLength={120} autoFocus placeholder="e.g. Ayesha Khan" value={values.name} onChange={(e) => update("name", e.target.value)} /></label>
        <div className="field-grid">
          <label className="field"><span>Roll number</span><input required maxLength={40} placeholder="e.g. CS-24-018" value={values.roll_no} onChange={(e) => update("roll_no", e.target.value)} /></label>
          <label className="field"><span>Phone number</span><input required maxLength={20} type="tel" placeholder="+92 300 1234567" value={values.phone} onChange={(e) => update("phone", e.target.value)} /></label>
        </div>
        <label className="field full"><span>Email address</span><input required maxLength={254} type="email" placeholder="student@university.edu" value={values.email} onChange={(e) => update("email", e.target.value)} /></label>
        <div className="field-grid">
          <label className="field select-field"><span>Department</span><select required value={values.department} onChange={(e) => update("department", e.target.value)}><option value="" disabled>Select department</option>{departments.map((department) => <option key={department}>{department}</option>)}</select><ChevronDown size={15} /></label>
          <label className="field select-field"><span>Semester</span><select required value={values.semester} onChange={(e) => update("semester", e.target.value)}><option value="" disabled>Select semester</option>{Array.from({ length: 8 }, (_, index) => <option key={index + 1} value={index + 1}>Semester {index + 1}</option>)}</select><ChevronDown size={15} /></label>
        </div>
        <AnimatePresence>{error && <motion.div className="form-error" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}><X size={15} />{error}</motion.div>}</AnimatePresence>
        <div className="form-actions"><button type="button" className="button secondary" onClick={onClose}>Cancel</button><button type="submit" className="button primary" disabled={saving}>{saving ? <LoaderCircle size={16} className="spin" /> : <Plus size={17} />}{saving ? "Adding student…" : "Add student"}</button></div>
      </form>
    </motion.section>
  </motion.div>;
}

export default function StudentDashboard() {
  const router = useRouter();
  const [view, setView] = useState<DashboardView>("overview");
  const [profileOpen, setProfileOpen] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbMessage, setDbMessage] = useState("");
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All departments");
  const [sortKey, setSortKey] = useState<keyof Student>("created_at");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [formOpen, setFormOpen] = useState(false);
  const [toast, setToast] = useState<Toast>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/students", { cache: "no-store" }); const result = await readResponse(response);
      if (!response.ok) throw new Error(result.error ?? "Unable to load records.");
      setStudents(result.students as Student[]); setDbMessage("");
    } catch (error) { setDbMessage(error instanceof Error ? error.message : "Unable to connect to the database."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(null), 3400); return () => window.clearTimeout(timer); }, [toast]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return students.filter((student) => (department === "All departments" || student.department === department) && (!query || [student.name, student.roll_no, student.email, student.phone, student.department, `semester ${student.semester}`].some((value) => String(value).toLowerCase().includes(query))))
      .sort((a, b) => { const left = String(a[sortKey] ?? "").toLowerCase(); const right = String(b[sortKey] ?? "").toLowerCase(); const comparison = left.localeCompare(right, undefined, { numeric: true }); return sortDirection === "asc" ? comparison : -comparison; });
  }, [students, search, department, sortKey, sortDirection]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const changeSort = (key: keyof Student) => { setSortDirection(sortKey === key && sortDirection === "asc" ? "desc" : "asc"); setSortKey(key); };
  const sortIcon = (key: keyof Student) => sortKey !== key ? <ArrowDownUp size={13} /> : sortDirection === "asc" ? <ArrowUp size={13} /> : <ArrowDown size={13} />;
  const onCreated = (student: Student) => { setStudents((current) => [student, ...current]); setFormOpen(false); setPage(1); setToast({ kind: "success", text: `${student.name} was added to the directory.` }); };
  const signOut = async () => { await fetch("/api/logout", { method: "POST" }); router.replace("/"); router.refresh(); };
  const showStudents = () => { setView("students"); setDepartment("All departments"); setPage(1); window.setTimeout(() => document.getElementById("students-table")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0); };
  const showDepartments = () => { setView("departments"); window.setTimeout(() => document.getElementById("department-directory")?.scrollIntoView({ behavior: "smooth", block: "center" }), 0); };
  const showOverview = () => { setView("overview"); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const chooseDepartment = (name: string) => { setDepartment(name); setPage(1); setView("students"); window.setTimeout(() => document.getElementById("students-table")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0); };
  const exportRows = filtered.map(({ name, roll_no, email, phone, department: dept, semester }) => ({ Name: name, "Roll No": roll_no, Email: email, Phone: phone, Department: dept, Semester: semester }));
  const copyRecords = async () => { try { await navigator.clipboard.writeText(["Name\tRoll No\tEmail\tPhone\tDepartment\tSemester", ...exportRows.map((row) => Object.values(row).join("\t"))].join("\n")); setToast({ kind: "success", text: `${exportRows.length} records copied to clipboard.` }); } catch { setToast({ kind: "error", text: "Clipboard access was unavailable." }); } };
  const exportCsv = () => { const csv = [Object.keys(exportRows[0] ?? { Name: "", "Roll No": "", Email: "", Phone: "", Department: "", Semester: "" }), ...exportRows.map(Object.values)].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n"); download(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }), "student-records.csv"); };
  const exportExcel = async () => { const XLSX = await import("xlsx"); const worksheet = XLSX.utils.json_to_sheet(exportRows); const workbook = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(workbook, worksheet, "Students"); XLSX.writeFile(workbook, "student-records.xlsx"); };
  const exportPdf = async () => { const [{ default: jsPDF }, autoTable] = await Promise.all([import("jspdf"), import("jspdf-autotable")]); const doc = new jsPDF(); doc.setFontSize(18); doc.text("Student Records · Directory", 14, 18); doc.setFontSize(10); doc.setTextColor(110); doc.text(`${exportRows.length} records · Generated ${new Date().toLocaleDateString()}`, 14, 25); autoTable.default(doc, { head: [["Name", "Roll No", "Email", "Phone", "Department", "Semester"]], body: exportRows.map(Object.values), startY: 32, styles: { fontSize: 8 }, headStyles: { fillColor: [42, 53, 47] } }); doc.save("student-records.pdf"); };
  function download(blob: Blob, filename: string) { const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click(); URL.revokeObjectURL(url); }

  return <main className="app-shell">
    <aside className="sidebar"><a className="brand" href="#"><span className="brand-mark"><GraduationCap size={20} strokeWidth={2.2} /></span><span>Student Records</span></a>
      <div className="side-label">WORKSPACE</div><nav className="side-nav"><button className={`nav-item ${view === "overview" ? "active" : ""}`} onClick={showOverview}><LayoutDashboard size={17} />Overview</button><button className={`nav-item ${view === "students" ? "active" : ""}`} onClick={showStudents}><Users size={17} />Students<span className="nav-count">{students.length}</span></button><button className={`nav-item muted ${view === "departments" ? "active" : ""}`} onClick={showDepartments}><BookOpen size={17} />Departments</button></nav>
      <div className="sidebar-bottom"><div className="help-card"><strong>Quick actions</strong><p>Add a student, search records, or export the list.</p><span className="help-stamp">STUDENT RECORDS</span></div><div className="profile"><div className="profile-avatar">AD</div><span><strong>Administrator</strong><small>Signed in</small></span></div></div>
    </aside>
    <section className="main-content" id="directory">
      <header className="topbar"><div className="breadcrumb"><span>Student Records</span><span className="crumb-slash">/</span><strong>{view === "departments" ? "Departments" : "Directory"}</strong></div><div className="topbar-right"><div className="profile-menu" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setProfileOpen(false); }}><button className="profile-menu-trigger" aria-label="Open account menu" aria-haspopup="menu" aria-expanded={profileOpen} onClick={() => setProfileOpen((open) => !open)}><span className="top-avatar">AD</span><ChevronDown size={14} /></button>{profileOpen && <div className="profile-dropdown" role="menu"><div className="profile-dropdown-heading"><strong>Administrator</strong><span>Signed in</span></div><button role="menuitem" onClick={() => { setProfileOpen(false); void signOut(); }}><LogOut size={15} />Sign out</button></div>}</div></div></header>
      <div className="page-wrap">
        <motion.div className="welcome-row" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45 }}><div><div className="eyebrow">ADMINISTRATION</div><h1>Student records<span className="title-period">.</span></h1><p className="page-description">Browse and manage enrolled students.</p></div><button className="button primary add-button" onClick={() => setFormOpen(true)}><Plus size={18} />Add student</button></motion.div>

        {dbMessage && <motion.div className="setup-banner" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}><div className="setup-icon"><ShieldCheck size={19} /></div><div><strong>Database unavailable</strong><p>{dbMessage.includes("DATABASE_URL") ? "Check the Neon connection and run database/schema.sql, or remove DATABASE_URL to use local SQLite." : dbMessage}</p></div><button className="setup-retry" onClick={() => void refresh()}>Retry</button></motion.div>}

        <motion.div className="stats-grid" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: .08 } } }}>
          <StatCard label="Total students" value={String(students.length).padStart(2, "0")} note="Current records" icon={<Users size={18} />} tint="mint" />
          <StatCard label="Departments" value={String(new Set(students.map((student) => student.department)).size).padStart(2, "0")} note="With enrolled students" icon={<BookOpen size={18} />} tint="lilac" />
          <StatCard label="Added this month" value={String(students.filter((student) => new Date(student.created_at).getMonth() === new Date().getMonth() && new Date(student.created_at).getFullYear() === new Date().getFullYear()).length).padStart(2, "0")} note="Created this month" icon={<GraduationCap size={18} />} tint="peach" />
        </motion.div>

        {view === "departments" && <motion.section id="department-directory" className="department-directory" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><div className="department-heading"><div><h2>Departments</h2><p>Select a department to view its student records.</p></div><span>{new Set(students.map((student) => student.department)).size} departments</span></div><div className="department-grid">{departments.map((name, index) => { const count = students.filter((student) => student.department === name).length; return <button key={name} className="department-card" onClick={() => chooseDepartment(name)}><span className={`department-icon ${colors[index % colors.length]}`}><BookOpen size={17} /></span><span className="department-info"><strong>{name}</strong><small>{count} {count === 1 ? "student" : "students"}</small></span><ChevronRight size={16} /></button>; })}</div></motion.section>}

        <motion.section id="students-table" className="directory-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .22, duration: .5 }}>
          <div className="table-heading"><div><div className="table-title-row"><h2>All students</h2><span className="result-count">{filtered.length}</span></div><p>Search, filter, and manage enrolled students.</p></div><div className="table-actions"><button className="button secondary export-button" onClick={() => window.print()}><Printer size={15} />Print</button><ExportMenu onCopy={copyRecords} onCsv={exportCsv} onExcel={() => void exportExcel()} onPdf={() => void exportPdf()} /></div></div>
          <div className="toolbar"><div className="search-box"><Search size={17} /><input aria-label="Search students" placeholder="Search name, roll no, email…" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />{search && <button aria-label="Clear search" onClick={() => setSearch("")}><X size={14} /></button>}<kbd>⌘ K</kbd></div><label className="filter-select"><ListFilter size={15} /><select aria-label="Filter by department" value={department} onChange={(event) => { setDepartment(event.target.value); setPage(1); }}><option>All departments</option>{departments.map((dept) => <option key={dept}>{dept}</option>)}</select><ChevronDown size={14} /></label></div>
          <div className="table-scroll"><table><thead><tr><th><button onClick={() => changeSort("name")}>STUDENT {sortIcon("name")}</button></th><th><button onClick={() => changeSort("roll_no")}>ROLL NO. {sortIcon("roll_no")}</button></th><th><button onClick={() => changeSort("email")}>EMAIL ADDRESS {sortIcon("email")}</button></th><th>PHONE</th><th><button onClick={() => changeSort("department")}>DEPARTMENT {sortIcon("department")}</button></th><th><button onClick={() => changeSort("semester")}>SEMESTER {sortIcon("semester")}</button></th></tr></thead>
            <tbody>{loading ? <tr><td colSpan={6} className="loading-cell"><LoaderCircle className="spin" size={21} />Loading your students…</td></tr> : visible.length ? visible.map((student, index) => <motion.tr key={student.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * .025 }}><td><div className="student-cell"><span className={`student-avatar ${colors[(student.id + index) % colors.length]}`}>{initials(student.name)}</span><span className="student-name">{student.name}</span></div></td><td><span className="roll-pill">{student.roll_no}</span></td><td><span className="email-cell">{student.email}</span></td><td><span className="phone-cell">{student.phone}</span></td><td><span className="department-cell">{student.department}</span></td><td><span className="semester-pill">{student.semester}<span> semester</span></span></td></motion.tr>) : <tr><td colSpan={6}><div className="empty-state"><div className="empty-illustration"><Users size={25} /></div><strong>{students.length ? "No students match those filters" : "No student records yet"}</strong><p>{students.length ? "Try a different search or department." : "Add a student to create the first record."}</p>{!students.length && <button className="button primary" onClick={() => setFormOpen(true)}><Plus size={16} />Add your first student</button>}</div></td></tr>}</tbody></table></div>
          <div className="table-footer"><span>Showing <strong>{filtered.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filtered.length)}</strong> of <strong>{filtered.length}</strong> students</span><div className="pagination"><label>Rows per page <select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}><option value={8}>8</option><option value={12}>12</option><option value={20}>20</option></select></label><button className="page-button" aria-label="Previous page" disabled={currentPage <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}><ChevronLeft size={16} /></button><span className="page-number">{currentPage} <span>/</span> {pageCount}</span><button className="page-button" aria-label="Next page" disabled={currentPage >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))}><ChevronRight size={16} /></button></div></div>
        </motion.section>
        <footer className="page-footer"><span>Student Records System</span><span>Administration <span className="footer-year">·</span> 2026</span></footer>
      </div>
    </section>
    <AnimatePresence>{formOpen && <StudentForm onCreated={onCreated} onClose={() => setFormOpen(false)} />}</AnimatePresence>
    <AnimatePresence>{toast && <motion.div className={`toast ${toast.kind}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}><span>{toast.kind === "success" ? <Check size={16} /> : <X size={16} />}</span>{toast.text}</motion.div>}</AnimatePresence>
  </main>;
}

function StatCard({ label, value, note, icon, tint }: { label: string; value: string; note: string; icon: React.ReactNode; tint: string }) {
  return <motion.article className="stat-card" variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: .4 } } }}><div className="stat-top"><span>{label}</span><span className={`stat-icon ${tint}`}>{icon}</span></div><div className="stat-value">{value}</div><div className="stat-note"><span className="note-dot" />{note}</div><span className={`stat-decoration ${tint}`} /></motion.article>;
}

function ExportMenu({ onCopy, onCsv, onExcel, onPdf }: { onCopy: () => void; onCsv: () => void; onExcel: () => void; onPdf: () => void }) {
  const [open, setOpen] = useState(false);
  const options = [{ label: "Copy to clipboard", detail: "Paste anywhere", icon: Clipboard, action: onCopy }, { label: "Download CSV", detail: ".csv file", icon: Download, action: onCsv }, { label: "Export to Excel", detail: ".xlsx file", icon: FileSpreadsheet, action: onExcel }, { label: "Download PDF", detail: ".pdf document", icon: FileDown, action: onPdf }];
  return <div className="export-wrap"><button className={`button primary export-main ${open ? "export-open" : ""}`} onClick={() => setOpen((value) => !value)}><Download size={15} />Export <ChevronDown size={14} /></button><AnimatePresence>{open && <motion.div className="export-menu" initial={{ opacity: 0, y: 7, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 5, scale: .98 }} transition={{ duration: .14 }}>{options.map(({ label, detail, icon: Icon, action }) => <button key={label} onClick={() => { action(); setOpen(false); }}><span className="export-icon"><Icon size={16} /></span><span className="export-label">{label}<small>{detail}</small></span><ChevronRight size={14} className="export-chevron" /></button>)}</motion.div>}</AnimatePresence></div>;
}

async function readResponse(response: Response): Promise<{ error?: string; students?: Student[]; student?: Student }> {
  const content = await response.text();
  try { return JSON.parse(content) as { error?: string; students?: Student[]; student?: Student }; }
  catch {
    return { error: response.status >= 500 ? `The app server returned an error (${response.status}). Restart the dev server and check its terminal output.` : "The server returned an unreadable response." };
  }
}
