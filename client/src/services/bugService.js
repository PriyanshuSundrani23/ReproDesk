import { mockBugs } from '../data/mockBugs.js';

// Single in-memory source of truth seeded from mockBugs
let bugs = mockBugs.map((bug) => ({ ...bug }));

function cloneBug(bug) {
  return { ...bug };
}

function getNextBugId() {
  const maxIdNumber = bugs.length > 0
    ? Math.max(...bugs.map((bug) => parseInt(bug.id.replace('BUG-', ''), 10) || 100))
    : 100;

  return `BUG-${maxIdNumber + 1}`;
}

export function fetchBugs() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(bugs.map(cloneBug));
    }, 800);
  });
}

export function fetchBugById(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const bug = bugs.find((item) => item.id === id);

      if (!bug) {
        reject(new Error(`Bug with ID "${id}" was not found.`));
        return;
      }

      resolve(cloneBug(bug));
    }, 300);
  });
}

export function createBug(data) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const now = new Date().toISOString();

      const newBug = {
        id: getNextBugId(),
        title: data.title,
        description: data.description,
        status: 'Open',
        priority: data.priority,
        reporter: 'You',
        assignee: null,
        createdAt: now,
        updatedAt: now,
      };

      bugs = [newBug, ...bugs];
      resolve(cloneBug(newBug));
    }, 300);
  });
}

export function updateBug(id, data) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = bugs.findIndex((item) => item.id === id);

      if (index === -1) {
        reject(new Error(`Bug with ID "${id}" was not found.`));
        return;
      }

      const existing = bugs[index];
      const updatedBug = {
        ...existing,
        ...data,
        id: existing.id,
        createdAt: existing.createdAt,
        updatedAt: new Date().toISOString(),
      };

      bugs = bugs.map((item) => (item.id === id ? updatedBug : item));
      resolve(cloneBug(updatedBug));
    }, 300);
  });
}

export function deleteBug(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const existing = bugs.find((item) => item.id === id);

      if (!existing) {
        reject(new Error(`Bug with ID "${id}" was not found.`));
        return;
      }

      bugs = bugs.filter((item) => item.id !== id);
      resolve(cloneBug(existing));
    }, 300);
  });
}
