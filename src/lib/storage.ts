import type { Priority, Status, Task } from "@/types";

const STORAGE_KEY = "task-manager-tasks";
const THEME_KEY = "task-manager-theme";

export const PRIORITIES: Priority[] = ["High", "Medium", "Low"];
export const STATUSES: Status[] = ["Pending", "In Progress", "Completed"];

export function seedTasks(): Task[] {
  return [
    {
      id: 1,
      title: "Submit B.Tech Mini Project Report",
      description: "Compile final report with abstract, methodology, results and references. Submit before the deadline on the portal.",
      priority: "High",
      dueDate: "2026-12-15",
      status: "In Progress",
    },
    {
      id: 2,
      title: "Prepare Viva Presentation Slides",
      description: "Create a 12-slide deck covering problem statement, system architecture, screenshots and future scope.",
      priority: "Medium",
      dueDate: "2026-12-20",
      status: "Pending",
    },
    {
      id: 3,
      title: "Test SQLite Database Queries",
      description: "Run all CRUD queries against the SQLite test database and log execution times for the report appendix.",
      priority: "High",
      dueDate: "2026-12-10",
      status: "Pending",
    },
    {
      id: 4,
      title: "Review Python CRUD Logic",
      description: "Code review the create/read/update/delete functions, add input validation and fix edge cases in the task module.",
      priority: "Low",
      dueDate: "2026-12-08",
      status: "Completed",
    },
    {
      id: 5,
      title: "Export Final Task Backup",
      description: "Export the finished database and project files as a ZIP backup before the submission demo.",
      priority: "Medium",
      dueDate: "2026-12-18",
      status: "Pending",
    },
  ];
}

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedTasks();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return seedTasks();
    return parsed.filter(
      (t: Task) =>
        t &&
        typeof t.id === "number" &&
        typeof t.title === "string" &&
        PRIORITIES.includes(t.priority) &&
        STATUSES.includes(t.status)
    );
  } catch {
    return seedTasks();
  }
}

export function saveTasks(tasks: Task[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export function loadTheme(): "light" | "dark" {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function saveTheme(theme: "light" | "dark") {
  localStorage.setItem(THEME_KEY, theme);
}
