import { useState, useEffect, useRef } from "react";

const SAMPLE_CSV = `Task ID,Task Name,Assigned To,Department,Status,Priority,Start Date,Due Date,Completion %
T001,Data Validation – Q1 Report,Priya Singh,Operations,Completed,High,2026-01-05,2026-01-15,100
T002,AI Training Dataset Review,Rahul Mehta,Data,In Progress,High,2026-01-10,2026-02-01,75
T003,Excel Dashboard – Finance,Vishakha Sharma,Operations,Completed,Medium,2026-01-12,2026-01-20,100
T004,Process Documentation Update,Ankit Verma,Operations,Pending,Low,2026-02-01,2026-02-15,0
T005,Competitor Analysis Report,Neha Gupta,Research,In Progress,High,2026-01-18,2026-02-10,60
T006,Client Data Cleanup,Rahul Mehta,Data,Completed,Medium,2026-01-08,2026-01-25,100
T007,Weekly KPI Tracker Setup,Priya Singh,Operations,In Progress,Medium,2026-02-01,2026-02-20,45
T008,Market Research – Cloud Vendors,Ankit Verma,Research,Pending,High,2026-02-05,2026-03-01,10
T009,Onboarding Data Entry Audit,Vishakha Sharma,Operations,Completed,Low,2026-01-20,2026-01-28,100
T010,Workflow Efficiency Review,Neha Gupta,Operations,In Progress,Medium,2026-02-10,2026-03-05,30
T011,Sales Funnel Data Mapping,Rahul Mehta,Data,Pending,High,2026-02-15,2026-03-10,5
T012,Azure Migration Checklist,Ankit Verma,IT,Completed,High,2026-01-15,2026-02-01,100
T013,Monthly Report – January,Vishakha Sharma,Operations,Completed,Medium,2026-02-01,2026-02-05,100
T014,Data Quality Framework,Priya Singh,Data,In Progress,High,2026-02-08,2026-03-15,55
T015,Vendor Contact Database,Neha Gupta,Research,Pending,Low,2026-02-20,2026-03-20,0`;

function parseCSV(text) {
  const lines = text.trim().split("\n");
  const headers = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const vals = line.split(",").map((v) => v.trim());
    return Object.fromEntries(headers.map((h, i) => [h, vals[i] ?? ""]));
  });
}

const STATUS_STYLE = {
  Completed:     { bg: "bg-green-100", text: "text-green-800", dot: "bg-green-500" },
  "In Progress": { bg: "bg-yellow-100", text: "text-yellow-800", dot: "bg-yellow-500" },
  Pending:       { bg: "bg-red-100", text: "text-red-800", dot: "bg-red-500" },
};

const PRIORITY_COLOR = {
  High: "text-red-500",
  Medium: "text-yellow-500",
  Low: "text-gray-400",
};

function ProgressBar({ value }) {
  const pct = parseInt(value) || 0;
  const color = pct === 100 ? "bg-green-500" : pct > 50 ? "bg-yellow-400" : "bg-red-400";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-200 rounded-full h-1.5 overflow-hidden">
        <div className={`${color} h-full rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-400 min-w-[28px]">{pct}%</span>
    </div>
  );
}

function StatCard({ label, value, sub, borderColor }) {
  return (
    <div className={`bg-white rounded-2xl p-5 shadow-sm border-t-4 ${borderColor}`}>
      <div className="text-2xl font-extrabold text-gray-900 tracking-tight">{value}</div>
      <div className="text-xs font-semibold text-gray-600 mt-1">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
    </div>
  );
}

function DonutChart({ segments, title }) {
  const r = 44, cx = 60, cy = 60, stroke = 16;
  const total = segments.reduce((s, d) => s + d.value, 0);
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  const arcs = segments.map((seg) => {
    const dash = (seg.value / total) * circumference;
    const arc = { ...seg, dash, gap: circumference - dash, offset };
    offset += dash;
    return arc;
  });
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm">
      <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">{title}</div>
      <div className="flex items-center gap-5">
        <svg width={120} height={120} className="shrink-0">
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f3f4f6" strokeWidth={stroke} />
          {arcs.map((arc, i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={arc.color} strokeWidth={stroke}
              strokeDasharray={`${arc.dash} ${arc.gap}`} strokeDashoffset={-arc.offset}
              style={{ transform: "rotate(-90deg)", transformOrigin: `${cx}px ${cy}px` }} />
          ))}
          <text x={cx} y={cy + 2} textAnchor="middle" dominantBaseline="middle" className="font-extrabold" style={{ fontSize: 14, fill: "#111" }}>{total}</text>
          <text x={cx} y={cy + 16} textAnchor="middle" style={{ fontSize: 9, fill: "#9ca3af" }}>tasks</text>
        </svg>
        <div className="flex flex-col gap-2.5">
          {segments.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }} />
              <span className="text-xs text-gray-600">{s.label}</span>
              <span className="text-xs font-bold text-gray-900 ml-auto pl-3">{s.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BarChart({ data, title }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm">
      <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">{title}</div>
      <div className="flex items-end gap-3 h-24">
        {data.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div className="text-xs font-bold" style={{ color: d.color }}>{d.value}</div>
            <div className="w-full rounded-t-sm transition-all duration-500" style={{ background: d.color, height: `${(d.value / max) * 72}px`, minHeight: 4, opacity: 0.85 }} />
            <div className="text-[10px] text-gray-400 text-center leading-tight">{d.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [data, setData]           = useState([]);
  const [filtered, setFiltered]   = useState([]);
  const [search, setSearch]       = useState("");
  const [statusFilter, setStatus] = useState("All");
  const [sortCol, setSortCol]     = useState(null);
  const [sortAsc, setSortAsc]     = useState(true);
  const [fileName, setFileName]   = useState("sample_data.csv");
  const fileRef = useRef();

  useEffect(() => { setData(parseCSV(SAMPLE_CSV)); }, []);

  useEffect(() => {
    let result = [...data];
    if (statusFilter !== "All") result = result.filter((r) => r.Status === statusFilter);
    if (search) result = result.filter((r) => Object.values(r).some((v) => v.toLowerCase().includes(search.toLowerCase())));
    if (sortCol) result.sort((a, b) => sortAsc ? (a[sortCol] ?? "").localeCompare(b[sortCol] ?? "") : (b[sortCol] ?? "").localeCompare(a[sortCol] ?? ""));
    setFiltered(result);
  }, [data, search, statusFilter, sortCol, sortAsc]);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => { try { setData(parseCSV(ev.target.result)); } catch { alert("Could not parse CSV."); } };
    reader.readAsText(file);
  };

  const handleSort = (col) => {
    if (sortCol === col) setSortAsc(!sortAsc);
    else { setSortCol(col); setSortAsc(true); }
  };

  const total        = data.length;
  const completed    = data.filter((r) => r.Status === "Completed").length;
  const inProgress   = data.filter((r) => r.Status === "In Progress").length;
  const pending      = data.filter((r) => r.Status === "Pending").length;
  const avgComp      = total ? Math.round(data.reduce((s, r) => s + (parseInt(r["Completion %"]) || 0), 0) / total) : 0;
  const highPriority = data.filter((r) => r.Priority === "High").length;

  const deptColors = ["#6366f1", "#f59e0b", "#10b981", "#ef4444", "#3b82f6"];
  const deptCounts = data.reduce((acc, r) => { acc[r.Department] = (acc[r.Department] || 0) + 1; return acc; }, {});
  const deptData   = Object.entries(deptCounts).map(([k, v], i) => ({ label: k, value: v, color: deptColors[i % deptColors.length] }));

  const COLS = ["Task ID", "Task Name", "Assigned To", "Department", "Status", "Priority", "Completion %"];

  return (
    <div className="min-h-screen bg-slate-100 font-sans">

      {/* Header */}
      <div className="bg-slate-900 px-8 py-4 flex items-center justify-between">
        <div>
          <div className="text-lg font-extrabold text-white tracking-tight">📊 Operational Dashboard</div>
          <div className="text-xs text-slate-400 mt-0.5">Task & Project Tracker — HighSpring India</div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">{fileName}</span>
          <button onClick={() => fileRef.current.click()}
            className="bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors">
            ⬆ Upload CSV
          </button>
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFile} />
        </div>
      </div>

      <div className="px-8 py-6 max-w-7xl mx-auto">

        {/* Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <StatCard label="Total Tasks"    value={total}         sub="all departments"  borderColor="border-indigo-500" />
          <StatCard label="Completed"      value={completed}     sub={`${Math.round((completed/total)*100)||0}% done`} borderColor="border-emerald-500" />
          <StatCard label="In Progress"    value={inProgress}    sub="active tasks"     borderColor="border-yellow-500" />
          <StatCard label="Pending"        value={pending}       sub="not started"      borderColor="border-red-500" />
          <StatCard label="Avg Completion" value={`${avgComp}%`} sub="across all tasks" borderColor="border-blue-500" />
          <StatCard label="High Priority"  value={highPriority}  sub="need attention"   borderColor="border-rose-600" />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <DonutChart title="Tasks by Status" segments={[
            { label: "Completed",   value: completed,  color: "#10b981" },
            { label: "In Progress", value: inProgress, color: "#f59e0b" },
            { label: "Pending",     value: pending,    color: "#ef4444" },
          ]} />
          <BarChart title="Tasks by Department" data={deptData} />
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl px-5 py-4 shadow-sm mb-4 flex flex-wrap gap-3 items-center">
          <input
            placeholder="🔍  Search tasks, people, departments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-[200px] border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-400 text-gray-800"
          />
          {["All", "Completed", "In Progress", "Pending"].map((s) => (
            <button key={s} onClick={() => setStatus(s)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${statusFilter === s ? "bg-slate-900 text-white" : "bg-slate-100 text-gray-600 hover:bg-slate-200"}`}>
              {s}
            </button>
          ))}
          <span className="text-xs text-gray-400 ml-auto">Showing {filtered.length} of {total}</span>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b-2 border-slate-200">
                  {COLS.map((col) => (
                    <th key={col} onClick={() => handleSort(col)}
                      className="px-4 py-3 text-left font-bold text-gray-600 cursor-pointer whitespace-nowrap select-none hover:text-gray-900">
                      {col} {sortCol === col ? (sortAsc ? "↑" : "↓") : ""}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((row, i) => {
                  const sc = STATUS_STYLE[row.Status] || { bg: "bg-gray-100", text: "text-gray-700", dot: "bg-gray-400" };
                  return (
                    <tr key={i} className={`border-b border-slate-50 ${i % 2 === 0 ? "bg-white" : "bg-slate-50/50"} hover:bg-indigo-50/40 transition-colors`}>
                      <td className="px-4 py-3 text-gray-400 font-semibold">{row["Task ID"]}</td>
                      <td className="px-4 py-3 font-semibold text-gray-900 max-w-[200px]">{row["Task Name"]}</td>
                      <td className="px-4 py-3 text-gray-600">{row["Assigned To"]}</td>
                      <td className="px-4 py-3 text-gray-600">{row.Department}</td>
                      <td className="px-4 py-3">
                        <span className={`${sc.bg} ${sc.text} px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                          {row.Status}
                        </span>
                      </td>
                      <td className={`px-4 py-3 font-bold text-xs ${PRIORITY_COLOR[row.Priority] || "text-gray-600"}`}>
                        {row.Priority === "High" ? "🔴" : row.Priority === "Medium" ? "🟡" : "⚪"} {row.Priority}
                      </td>
                      <td className="px-4 py-3 min-w-[130px]"><ProgressBar value={row["Completion %"]} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="text-center py-10 text-gray-400">No tasks found.</div>}
          </div>
        </div>

        <div className="text-center text-xs text-slate-300 mt-5 pb-2">
          Operational Dashboard • Built with React + Tailwind CSS • Deployed on GitHub Pages
        </div>
      </div>
    </div>
  );
}