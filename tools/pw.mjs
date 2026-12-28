// Playwright from node_modules, or a global install.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import path from 'node:path';
const r = createRequire(import.meta.url); let pw; try { pw = r('playwright'); } catch { pw = r(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }
export const { chromium, devices } = pw;
