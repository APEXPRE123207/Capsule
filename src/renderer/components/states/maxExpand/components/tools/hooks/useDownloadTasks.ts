

import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import type { DownloadTaskSnapshot } from '../config/downloadToolConfig';

interface UseDownloadTasksResult {
  tasks: DownloadTaskSnapshot[];
  setTasks: Dispatch<SetStateAction<DownloadTaskSnapshot[]>>;
  defaultDir: string;
  nowMs: number;
  activeTask: DownloadTaskSnapshot | null;
}

export function useDownloadTasks(): UseDownloadTasksResult {
  const [tasks, setTasks] = useState<DownloadTaskSnapshot[]>([]);
  const [defaultDir, setDefaultDir] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    let disposed = false;
    window.api.downloadGetDefaultDir().then((dir) => {
      if (disposed) return;
      setDefaultDir(dir || '');
    }).catch(() => { });
    window.api.downloadList().then((list) => {
      if (disposed) return;
      setTasks((list || []).slice().sort((a, b) => b.createdAt - a.createdAt));
    }).catch(() => { });
    const off = window.api.onDownloadTaskUpdated((task) => {
      setTasks((prev) => {
        const exists = prev.some((item) => item.id === task.id);
        const next = exists
          ? prev.map((item) => (item.id === task.id ? task : item))
          : [task, ...prev];
        return next.slice().sort((a, b) => b.createdAt - a.createdAt);
      });
    });

    return () => {
      disposed = true;
      off();
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const activeTask = useMemo(() => {
    return tasks.find((task) => task.status === 'downloading') || null;
  }, [tasks]);

  return {
    tasks,
    setTasks,
    defaultDir,
    nowMs,
    activeTask,
  };
}
