"use client";

import React, { useEffect, useState } from "react";

// Simple Task Manager for Next.js (App Router) — put this file at /app/page.tsx

type Task = {
  id: string;
  name: string;
  completed: boolean;
};

export default function Page() {
  const STORAGE_KEY = "tasks_v1";

  const [tasks, setTasks] = useState<Task[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "completed" | "pending">("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");

  // load from localStorage once
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setTasks(JSON.parse(raw));
    } catch (e) {
      console.error("failed to load tasks:", e);
    }
  }, []);

  // persist tasks
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error("failed to save tasks:", e);
    }
  }, [tasks]);

  function makeId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function addTask(e?: React.FormEvent) {
    e?.preventDefault();
    const name = query.trim();
    if (!name) return;
    const newTask: Task = { id: makeId(), name, completed: false };
    setTasks((p) => [newTask, ...p]);
    setQuery("");
  }

  function toggleTask(id: string) {
    setTasks((p) => p.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }

  function deleteTask(id: string) {
    setTasks((p) => p.filter((t) => t.id !== id));
  }

  function startEdit(t: Task) {
    setEditingId(t.id);
    setEditingText(t.name);
  }

  function saveEdit() {
    if (!editingId) return;
    const text = editingText.trim();
    if (!text) return;
    setTasks((p) => p.map((t) => (t.id === editingId ? { ...t, name: text } : t)));
    setEditingId(null);
    setEditingText("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingText("");
  }

  const visibleTasks = tasks.filter((t) => {
    if (filter === "all") return true;
    if (filter === "completed") return t.completed;
    return !t.completed;
  });

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
          <h1 className="text-2xl md:text-3xl font-semibold text-slate-700 mb-4 text-center">Task Manager</h1>

          {/* Add form */}
          <form onSubmit={addTask} className="flex gap-2 mb-4">
            <input
              className="flex-1 px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-300"
              placeholder="Add a new task..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition"
            >
              Add
            </button>
          </form>

          {/* Filters */}
          <div className="flex items-center gap-2 mb-4 justify-center">
            {(["all", "completed", "pending"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-full text-sm border ${filter === f ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-700 border-slate-200"} transition`}
              >
                {f[0].toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          {/* Task list */}
          <div className="space-y-2">
            {visibleTasks.length === 0 ? (
              <p className="text-center text-sm text-slate-500 py-8">No tasks here — add your first task!</p>
            ) : (
              visibleTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 p-3 border border-slate-100 rounded-xl shadow-sm bg-white transition transform hover:scale-[1.01]"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                      className="w-5 h-5 rounded text-indigo-600"
                      aria-label={`Mark ${task.name} as ${task.completed ? "pending" : "completed"}`}
                    />

                    {/* task text or edit input */}
                    <div>
                      {editingId === task.id ? (
                        <input
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveEdit();
                            if (e.key === "Escape") cancelEdit();
                          }}
                          className="px-3 py-1 border rounded-md w-56 md:w-96 outline-none"
                          autoFocus
                        />
                      ) : (
                        <div className={`text-sm md:text-base ${task.completed ? "line-through text-slate-400" : "text-slate-700"}`}>
                          {task.name}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {editingId === task.id ? (
                      <>
                        <button onClick={saveEdit} className="px-3 py-1 rounded bg-green-500 text-white text-sm">Save</button>
                        <button onClick={cancelEdit} className="px-3 py-1 rounded bg-slate-200 text-sm">Cancel</button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEdit(task)}
                          className="px-2 py-1 rounded bg-slate-100 text-sm hover:bg-slate-200 transition"
                          aria-label={`Edit ${task.name}`}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="px-2 py-1 rounded bg-rose-100 text-sm hover:bg-rose-200 transition"
                          aria-label={`Delete ${task.name}`}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* footer */}
          <div className="mt-4 text-center text-sm text-slate-500">Persistence: saved to localStorage • Responsive card</div>
        </div>

        <p className="text-center mt-4 text-xs text-slate-400">Tip: press Enter to add task, Esc to cancel edit.</p>
      </div>
    </main>
  );
}
