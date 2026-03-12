export const API_URL = 'https://script.google.com/macros/s/AKfycbyaqWx2KEt7_Jg9JgiS0kJT_d7qkaxpikeqg7_s_1gxAXxbFkpdRSbC87U16WeM9WZw/exec';

export class WorkFlowDB {
  async loadActivities(): Promise<any[] | null> {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      return data.activities && data.activities.length > 0 ? data.activities : null;
    } catch (error) {
      console.error('Failed to load Activities from GAS:', error);
      return null;
    }
  }

  async loadSchedule(): Promise<any | null> {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      return data.schedule && Object.keys(data.schedule).length > 0 ? Object.keys(data.schedule).reduce((acc: any, key: string) => {
        // Garantindo que a chave gerada do Google Planilhas volte ao formato da interface (sem as aspas extras ou lixo)
        acc[key] = data.schedule[key]; 
        return acc;
      }, {}) : null;
    } catch (error) {
      console.error('Failed to load Schedule from GAS:', error);
      return null;
    }
  }

  async saveActivities(activities: any[]): Promise<void> {
    try {
      // Usando text/plain para evitar que o navegador bloqueie por "Preflight (OPTIONS)" no CORS do Google Apps Script. O conteudo interno ainda é JSON.
      await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          action: 'saveActivities',
          payload: activities
        })
      });
    } catch (error) {
      console.error('Failed to save Activities to GAS:', error);
      throw error;
    }
  }

  async saveSchedule(schedule: any): Promise<void> {
    try {
       await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          action: 'saveSchedule',
          payload: schedule
        })
      });
    } catch (error) {
      console.error('Failed to save Schedule to GAS:', error);
      throw error;
    }
  }

  async loadKanbanTasks(): Promise<any[] | null> {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      return data.kanban && data.kanban.length > 0 ? data.kanban : null;
    } catch (error) {
      console.error('Failed to load Kanban tasks from GAS:', error);
      return null;
    }
  }

  async saveKanbanTasks(tasks: any[]): Promise<void> {
    try {
       await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          action: 'saveKanbanTasks',
          payload: tasks
        })
      });
    } catch (error) {
      console.error('Failed to save Kanban tasks to GAS:', error);
      throw error;
    }
  }
}

export const db = new WorkFlowDB();
