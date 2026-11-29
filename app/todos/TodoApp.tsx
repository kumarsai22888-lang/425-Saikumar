"use client";

import { useEffect, useState, type FormEvent } from "react";
import styles from "./todo.module.css";

interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}

const STORAGE_KEY = "pesu-todo-list-tasks";

function createTaskId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function parseStoredTasks(raw: string | null): TodoItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is TodoItem =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as TodoItem).id === "string" &&
        typeof (item as TodoItem).text === "string" &&
        typeof (item as TodoItem).completed === "boolean"
    );
  } catch {
    return [];
  }
}

export default function TodoApp() {
  const [tasks, setTasks] = useState<TodoItem[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isHydrated, setIsHydrated] = useState(false);

  // Load saved tasks only after client mount to avoid SSR/client hydration mismatches.
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        setTasks(parseStoredTasks(saved));
      } catch {
        setTasks([]);
      } finally {
        setIsHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist task changes to localStorage once initial mount load has completed.
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota or private browsing errors without crashing UI.
    }
  }, [tasks, isHydrated]);

  function handleAddTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = inputValue.trim();

    if (!trimmed) {
      setErrorMessage("Please enter a task before adding.");
      return;
    }

    const newTask: TodoItem = {
      id: createTaskId(),
      text: trimmed,
      completed: false,
    };

    setTasks((prev) => [...prev, newTask]);
    setInputValue("");
    setErrorMessage("");
  }

  function handleToggleTask(id: string) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }

  function handleDeleteTask(id: string) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  const completedCount = tasks.filter((task) => task.completed).length;

  return (
    <div className={styles.app}>
      <form className={styles.form} onSubmit={handleAddTask} noValidate>
        <label htmlFor="task-input" className={styles.srOnly}>
          New task
        </label>
        <input
          id="task-input"
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (errorMessage) setErrorMessage("");
          }}
          placeholder="Enter a task..."
          className={styles.input}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={errorMessage ? "task-error" : undefined}
        />
        <button type="submit" className={styles.addButton}>
          Add
        </button>
      </form>

      {errorMessage && (
        <p id="task-error" className={styles.error} role="alert">
          {errorMessage}
        </p>
      )}

      {!isHydrated ? (
        <p className={styles.statusMessage}>Loading saved tasks...</p>
      ) : tasks.length === 0 ? (
        <p className={styles.emptyState}>
          No tasks yet. Add your first task above.
        </p>
      ) : (
        <>
          <div className={styles.summary} aria-live="polite">
            <span>
              {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
            </span>
            <span>
              {completedCount} completed &middot; {tasks.length - completedCount}{" "}
              remaining
            </span>
          </div>

          <ul className={styles.list}>
            {tasks.map((task) => (
              <li
                key={task.id}
                className={`${styles.item} ${
                  task.completed ? styles.itemCompleted : ""
                }`}
              >
                <label className={styles.taskLabel}>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => handleToggleTask(task.id)}
                    className={styles.checkbox}
                  />
                  <span
                    className={`${styles.taskText} ${
                      task.completed ? styles.taskTextCompleted : ""
                    }`}
                  >
                    {task.text}
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => handleDeleteTask(task.id)}
                  className={styles.deleteButton}
                  aria-label={`Delete ${task.text}`}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
