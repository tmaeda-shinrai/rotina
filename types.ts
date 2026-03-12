
export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';

export interface Activity {
  id: string;
  name: string;
  color: string;
}

export interface Schedule {
  [dateSlotKey: string]: string; // "YYYY-MM-DD-HH:mm" -> ActivityId
}

export interface KanbanTask {
  id: string;
  title: string;
  description?: string;
  status: 'TODO' | 'DOING' | 'DONE';
}

export enum ViewMode {
  CALENDAR = 'CALENDAR',
  DASHBOARD = 'DASHBOARD',
  KANBAN = 'KANBAN'
}
