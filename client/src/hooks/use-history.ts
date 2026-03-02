import { useState, useEffect } from 'react';

export interface QueryHistoryItem {
  query: string;
  timestamp: number;
}

const HISTORY_KEY = 'sql_query_history';

export function useHistory() {
  const [history, setHistory] = useState<QueryHistoryItem[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY);
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (err) {
      console.error('Failed to load query history', err);
    }
  }, []);

  const addHistory = (query: string) => {
    try {
      const newItem: QueryHistoryItem = { query, timestamp: Date.now() };
      setHistory(prev => {
        const updated = [newItem, ...prev];
        localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      console.error('Failed to save query history', err);
    }
  };

  const clearHistory = () => {
    try {
      localStorage.removeItem(HISTORY_KEY);
      setHistory([]);
    } catch (err) {
      console.error('Failed to clear query history', err);
    }
  };

  return { history, addHistory, clearHistory };
}
