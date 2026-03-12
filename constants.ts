
import { DayOfWeek } from './types';

export const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export const DAY_LABELS: Record<DayOfWeek, string> = {
  Monday: 'SEGUNDA',
  Tuesday: 'TERÇA',
  Wednesday: 'QUARTA',
  Thursday: 'QUINTA',
  Friday: 'SEXTA'
};

export const TIME_SLOTS = [
  '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00',
  '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00',
  '15:30', '16:00', '16:30', '17:00', '17:30', '18:00'
];

export const DEFAULT_ACTIVITIES = [
  { id: '1', name: 'Atividade 1', color: '#3b82f6' }, // blue
  { id: '2', name: 'Atividade 2', color: '#10b981' }, // emerald
  { id: '3', name: 'Atividade 3', color: '#f59e0b' }, // amber
  { id: '4', name: 'Atividade 4', color: '#8b5cf6' }, // violet
  { id: '5', name: 'Atividade 5', color: '#ef4444' }, // red
  { id: '6', name: 'Atividade 6', color: '#06b6d4' }, // cyan
];
