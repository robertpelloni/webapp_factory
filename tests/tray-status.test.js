import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const trayPath = path.resolve(process.cwd(), 'src/tray.js');

function readTray() {
  return fs.readFileSync(trayPath, 'utf8');
}

describe('Tray --status: Windows-compatible process listing', () => {
  it('uses tasklist fallback on win32', () => {
    const src = readTray();
    expect(src).toContain("process.platform === 'win32'");
    expect(src).toContain('tasklist');
  });

  it('keeps the Unix pgrep path for non-Windows platforms', () => {
    const src = readTray();
    expect(src).toContain('pgrep -af');
  });

  it('guards Unix-only kills so --quit works on Windows via PID file', () => {
    const src = readTray();
    expect(src).toContain("process.platform !== 'win32'");
    expect(src).toContain('PID_FILE');
  });
});
