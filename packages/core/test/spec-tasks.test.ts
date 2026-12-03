import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

// A spec task list must say what it knows. Every ticked task names the files that implement and test
// it, every unticked task says why, and a parent is ticked only when all its sub-tasks are.
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const SPECS = ['graveward-core', 'graveward-web'];

interface Task {
  id: string;
  ticked: boolean;
  indent: number;
  line: string;
  children: Task[];
}

const TASK_LINE = /^(\s*)- \[( |x)\]\*? (\d+(?:\.\d+)*)\.? /;

function parseTasks(text: string): Task[] {
  const all: Task[] = [];
  const stack: Task[] = [];
  for (const line of text.split('\n')) {
    const m = TASK_LINE.exec(line);
    if (!m) continue;
    const task: Task = {
      id: m[3],
      ticked: m[2] === 'x',
      indent: m[1].length,
      line,
      children: [],
    };
    while (stack.length && stack[stack.length - 1].indent >= task.indent) stack.pop();
    stack[stack.length - 1]?.children.push(task);
    stack.push(task);
    all.push(task);
  }
  return all;
}

const isTestPath = (p: string) => /(^|\/)test\/|\.test\.tsx?$/.test(p);

describe.each(SPECS)('.kiro/specs/%s/tasks.md', (spec) => {
  const tasks = parseTasks(readFileSync(join(ROOT, `.kiro/specs/${spec}/tasks.md`), 'utf8'));

  it('lists tasks', () => {
    expect(tasks.length).toBeGreaterThan(5);
  });

  it('every ticked leaf task names existing files, including a test', () => {
    for (const t of tasks.filter((x) => x.ticked && x.children.length === 0)) {
      const m = /\(done: ([^)]+)\)\s*$/.exec(t.line);
      expect(m, `task ${t.id} is ticked but has no "(done: ...)" evidence`).not.toBeNull();
      const paths = m![1].split(',').map((p) => p.trim());
      for (const p of paths) {
        expect(existsSync(join(ROOT, p)), `task ${t.id}: ${p} does not exist`).toBe(true);
      }
      expect(paths.some(isTestPath), `task ${t.id}: no test file in its evidence`).toBe(true);
    }
  });

  it('every ticked parent task has all sub-tasks ticked and says so', () => {
    for (const t of tasks.filter((x) => x.ticked && x.children.length > 0)) {
      const open = t.children.filter((c) => !c.ticked).map((c) => c.id);
      expect(open, `task ${t.id} is ticked but ${open.join(', ')} is not`).toEqual([]);
      expect(t.line, `task ${t.id}`).toMatch(/\(done: all sub-tasks ticked\)\s*$/);
    }
  });

  it('every unticked task gives a one-line reason, and an unticked parent has an open sub-task', () => {
    for (const t of tasks.filter((x) => !x.ticked)) {
      const m = /\(not done: ([^)]+)\)\s*$/.exec(t.line);
      expect(m, `task ${t.id} is unticked but has no "(not done: ...)" reason`).not.toBeNull();
      if (t.children.length > 0) {
        expect(
          t.children.some((c) => !c.ticked),
          `task ${t.id} is unticked but all its sub-tasks are ticked`
        ).toBe(true);
      }
    }
  });
});
