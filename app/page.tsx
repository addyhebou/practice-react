'use client';
import { useState } from 'react';

// Description:

// Build a todo app with add, delete, toggle complete, and filter by All/Active/Completed.

interface Item {
  value: string;
  id: number;
  completed: boolean;
}

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [value, setValue] = useState<string>('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  };

  const handleSubmitTask = () => {
    if (value.length === 0) return;
    setItems([...items, { value, id: Date.now(), completed: false }]);
    setValue('');
  };

  const handleDeleteTask = (itemID: number) => {
    setItems(items.filter((item) => item.id !== itemID));
  };

  const handleToggleStatus = (itemID: number) => {
    setItems(
      items.map((item) => {
        if (item.id === itemID) {
          return { ...item, completed: !item.completed };
        }
        return item;
      })
    );
  };

  const handleFilterTasks = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilter(e.target.value as 'all' | 'active' | 'completed');
  };

  const filteredItems = items.filter((item) => {
    if (filter === 'all') return true;
    if (filter === 'active') return !item.completed;
    if (filter === 'completed') return item.completed;
  });

  return (
    <div>
      <h1>Practice</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmitTask();
        }}
      >
        <input
          value={value}
          onChange={handleValueChange}
          placeholder="Enter task"
        />
        <button type="submit">Submit Task</button>
      </form>
      <select onChange={handleFilterTasks}>
        <option value="all">View all</option>
        <option value="active">View active</option>
        <option value="completed">View completed</option>
      </select>
      {filteredItems.map((item) => {
        return (
          <div key={item.id}>
            <p>{item.value}</p>
            <p>Status: {item.completed ? 'completed' : 'active'}</p>
            <button onClick={() => handleDeleteTask(item.id)}>
              Delete Task
            </button>
            <button onClick={() => handleToggleStatus(item.id)}>
              Mark as {item.completed ? 'active' : 'complete'}
            </button>
          </div>
        );
      })}
    </div>
  );
}
