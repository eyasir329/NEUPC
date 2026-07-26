'use client';

import { useState } from 'react';
import { CheckCircle2, Circle, ListTodo } from 'lucide-react';
import { GlassCard, WidgetHeader, WidgetCount } from './WidgetKit';

export function DailyTodoWidget({ todos: initialTodos }) {
  const [todos, setTodos] = useState(initialTodos || []);

  const handleToggleTodo = (id) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <GlassCard
      padding=""
      className="relative overflow-hidden p-5 sm:p-6"
      id="daily-todo-widget"
    >
      <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-sky-500/8 blur-3xl" />
      <div className="relative space-y-4">
        <WidgetHeader
          icon={ListTodo}
          title="Daily Tasks"
          className="mb-0"
          right={
            <WidgetCount>
              {completedCount}/{todos.length} done
            </WidgetCount>
          }
        />

        <div className="scrollbar-thin scrollbar-thumb-neutral-800 scrollbar-track-transparent max-h-[220px] space-y-2 overflow-y-auto pr-1">
          {todos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/[0.06] py-6 text-center font-sans text-xs font-medium text-neutral-600">
              No daily tasks.
            </div>
          ) : (
            todos.map((todo) => (
              <button
                key={todo.id}
                type="button"
                onClick={() => handleToggleTodo(todo.id)}
                className={`group flex w-full cursor-pointer items-center justify-between rounded-xl border bg-white/[0.02] p-3 text-left transition select-none hover:bg-white/[0.05] ${
                  todo.completed
                    ? 'border-white/[0.03] opacity-60'
                    : 'border-white/[0.06] hover:border-[#B6F36B]/25'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3 pr-2">
                  {todo.completed ? (
                    <CheckCircle2
                      size={16}
                      className="flex-shrink-0 text-[#B6F36B]"
                    />
                  ) : (
                    <Circle
                      size={16}
                      className="flex-shrink-0 text-neutral-600 transition-colors group-hover:text-[#B6F36B]"
                    />
                  )}
                  <span
                    className={`text-xs leading-relaxed font-medium ${
                      todo.completed
                        ? 'text-neutral-500 line-through'
                        : 'text-neutral-200'
                    }`}
                  >
                    {todo.text}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>

        <p className="text-center font-mono text-[11px] leading-normal text-neutral-500 italic">
          Completing tasks logs activity to your Daily Todo heatmap.
        </p>
      </div>
    </GlassCard>
  );
}
