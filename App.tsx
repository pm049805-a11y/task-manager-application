import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Circle,
  ClipboardList,
  Clock,
  Download,
  Flag,
  ListTodo,
  Moon,
  Pencil,
  Plus,
  Search,
  Sun,
  Trash2,
} from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import TaskModal from "@/components/TaskModal";
import { loadTasks, loadTheme, PRIORITIES, saveTasks, saveTheme, seedTasks, STATUSES } from "@/lib/storage";
import type { Priority, Status, Task } from "@/types";

const PRIORITY_STYLES: Record<Priority, string> = {
  High: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400",
  Medium: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  Low: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
};

const STATUS_STYLES: Record<Status, string> = {
  Pending: "bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-400",
  "In Progress": "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400",
  Completed: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-400",
};

const PRIORITY_RANK: Record<Priority, number> = { High: 0, Medium: 1, Low: 2 };

type SortKey = "priority" | "dueDate";

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [theme, setTheme] = useState<"light" | "dark">(() => loadTheme());
  const [search, setSearch] = useState("");
  const [filterPriority, setFilterPriority] = useState<"All" | Priority>("All");
  const [filterStatus, setFilterStatus] = useState<"All" | Status>("All");
  const [sortKey, setSortKey] = useState<SortKey | "none">("none");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  useEffect(() => saveTasks(tasks), [tasks]);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    saveTheme(theme);
  }, [theme]);

  const nextId = tasks.length > 0 ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;

  const visibleTasks = useMemo(() => {
    let list = tasks.filter((t) => {
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterPriority !== "All" && t.priority !== filterPriority) return false;
      if (filterStatus !== "All" && t.status !== filterStatus) return false;
      return true;
    });
    if (sortKey === "priority") {
      list = [...list].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || a.id - b.id);
    } else if (sortKey === "dueDate") {
      list = [...list].sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate) || a.id - b.id;
      });
    }
    return list;
  }, [tasks, search, filterPriority, filterStatus, sortKey]);

  const stats = useMemo(
    () => ({
      total: tasks.length,
      pending: tasks.filter((t) => t.status === "Pending").length,
      high: tasks.filter((t) => t.priority === "High").length,
      completed: tasks.filter((t) => t.status === "Completed").length,
    }),
    [tasks]
  );

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditing(task);
    setModalOpen(true);
  };

  const handleSave = (task: Task) => {
    setTasks((prev) =>
      editing ? prev.map((t) => (t.id === task.id ? task : t)) : [...prev, task]
    );
    setModalOpen(false);
    setEditing(null);
  };

  const toggleCompleted = (task: Task) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id ? { ...t, status: t.status === "Completed" ? "Pending" : "Completed" } : t
      )
    );
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setTasks((prev) => prev.filter((t) => t.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const exportCsv = () => {
    const esc = (v: string) => '"' + v.replace(/"/g, '""') + '"';
    const header = "ID,Title,Description,Priority,Due Date,Status";
    const rows = visibleTasks.map((t) =>
      [t.id, t.title, t.description, t.priority, t.dueDate, t.status].map((v) => esc(String(v ?? ""))).join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tasks-export.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setSearch("");
    setFilterPriority("All");
    setFilterStatus("All");
    setSortKey("none");
  };

  const statCards = [
    { label: "Total Tasks", value: stats.total, icon: ClipboardList, cls: "text-sky-600 dark:text-sky-400 bg-sky-100 dark:bg-sky-500/15" },
    { label: "Pending", value: stats.pending, icon: Clock, cls: "text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-500/15" },
    { label: "High Priority", value: stats.high, icon: Flag, cls: "text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-500/15" },
    { label: "Completed", value: stats.completed, icon: CheckCircle2, cls: "text-teal-600 dark:text-teal-400 bg-teal-100 dark:bg-teal-500/15" },
  ];

  const selectCls =
    "rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 transition";

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 transition-colors">
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-800/80 backdrop-blur border-b border-slate-200 dark:border-slate-700">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-600 p-2 shadow-sm">
              <ListTodo className="text-white" size={22} />
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Task Manager Application
            </h1>
          </div>
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-lg p-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
            aria-label="Toggle light and dark mode"
          >
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl bg-white dark:bg-slate-800 p-5 shadow-sm border border-slate-200/60 dark:border-slate-700/60 hover:shadow-md transition-shadow"
            >
              <div className={"inline-flex rounded-xl p-2.5 " + card.cls}>
                <card.icon size={20} />
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{card.value}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl bg-white dark:bg-slate-800 shadow-sm border border-slate-200/60 dark:border-slate-700/60 overflow-hidden">
          <div className="p-4 sm:p-5 flex flex-wrap items-center gap-3 border-b border-slate-200 dark:border-slate-700">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks by title..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
              />
            </div>
            <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value as "All" | Priority)} className={selectCls} aria-label="Filter by priority">
              <option value="All">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as "All" | Status)} className={selectCls} aria-label="Filter by status">
              <option value="All">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select value={sortKey} onChange={(e) => setSortKey(e.target.value as SortKey | "none")} className={selectCls} aria-label="Sort tasks">
              <option value="none">Sort: Default</option>
              <option value="priority">Sort: Priority</option>
              <option value="dueDate">Sort: Due Date</option>
            </select>
            <div className="flex items-center gap-3 ml-auto">
              <button
                onClick={exportCsv}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-600 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
              >
                <Download size={16} />
                Export CSV
              </button>
              <button
                onClick={openAdd}
                className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition"
              >
                <Plus size={16} />
                Add Task
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
                  <th className="px-4 py-3 font-semibold">ID</th>
                  <th className="px-4 py-3 font-semibold">Title</th>
                  <th className="px-4 py-3 font-semibold hidden md:table-cell">Description</th>
                  <th className="px-4 py-3 font-semibold">Priority</th>
                  <th className="px-4 py-3 font-semibold">Due Date</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleTasks.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-slate-500 dark:text-slate-400">
                      {tasks.length === 0 ? (
                        <div className="space-y-3">
                          <p>No tasks yet. Add your first task to get started.</p>
                          <button
                            onClick={() => setTasks(seedTasks())}
                            className="text-sm font-medium text-teal-600 dark:text-teal-400 hover:underline"
                          >
                            Restore sample tasks
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <p>No tasks match your filters.</p>
                          <button
                            onClick={resetFilters}
                            className="text-sm font-medium text-teal-600 dark:text-teal-400 hover:underline"
                          >
                            Clear filters
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )}
                {visibleTasks.map((task) => (
                  <tr
                    key={task.id}
                    className="border-b border-slate-100 dark:border-slate-700/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                  >
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 font-mono">{task.id}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <button
                          onClick={() => toggleCompleted(task)}
                          aria-label={task.status === "Completed" ? "Mark as pending" : "Mark as completed"}
                          className="shrink-0 text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition"
                        >
                          {task.status === "Completed" ? (
                            <CheckCircle2 className="text-teal-600 dark:text-teal-400" size={18} />
                          ) : (
                            <Circle size={18} />
                          )}
                        </button>
                        <span
                          className={
                            "font-medium text-slate-900 dark:text-white " +
                            (task.status === "Completed" ? "line-through opacity-60" : "")
                          }
                        >
                          {task.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-slate-600 dark:text-slate-400 line-clamp-2 max-w-xs">
                        {task.description || <span className="italic text-slate-400">—</span>}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={"inline-flex rounded-full px-2.5 py-1 text-xs font-semibold " + PRIORITY_STYLES[task.priority]}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">{task.dueDate || "—"}</td>
                    <td className="px-4 py-3">
                      <span className={"inline-flex rounded-full px-2.5 py-1 text-xs font-semibold " + STATUS_STYLES[task.status]}>
                        {task.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEdit(task)}
                          aria-label={"Edit task " + task.title}
                          className="rounded-lg p-2 text-sky-600 dark:text-sky-400 hover:bg-sky-100 dark:hover:bg-sky-500/15 transition"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(task)}
                          aria-label={"Delete task " + task.title}
                          className="rounded-lg p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/15 transition"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
            Showing {visibleTasks.length} of {tasks.length} tasks
          </div>
        </section>
      </main>

      <TaskModal
        open={modalOpen}
        editing={editing}
        nextId={nextId}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSave={handleSave}
      />
      <ConfirmDialog
        open={deleteTarget !== null}
        taskTitle={deleteTarget?.title ?? ""}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
