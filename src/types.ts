export type Priority = "High" | "Medium" | "Low";
export type Status = "Pending" | "In Progress" | "Completed";

export interface Task {
  id: number;
  title: string;
  description: string;
  priority: Priority;
  dueDate: string; // YYYY-MM-DD
  status: Status;
}
