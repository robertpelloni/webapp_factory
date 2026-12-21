export const dynamic = 'force-dynamic';
import os from 'os';
import path from 'path';
import fs from 'fs';
import sqlite3 from 'sqlite3';
import { Pool } from 'pg';

function isPidAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

// Derive daemon state from the tray PID file instead of hardcoding it:
// `node src/tray.js --start-all` records the dashboard pid on line 1 and the
// scheduler pid on line 2. Signal 0 checks liveness without disturbing them.
function probeDaemon() {
  const fallback = { daemonOnline: false, cronScheduled: false };
  try {
    const pidCandidates = [
      path.resolve(process.cwd(), '.factory_servers.pid'),
      path.resolve(process.cwd(), '../../.factory_servers.pid'),
    ];
    const pidFile = pidCandidates.find((p) => {
      try {
        return fs.existsSync(p);
      } catch {
        return false;
      }
    });
    if (!pidFile) return fallback;
    const pids = fs
      .readFileSync(pidFile, 'utf8')
      .split('\n')
      .map((line) => parseInt(line.trim(), 10))
      .filter((pid) => Number.isFinite(pid));
    const alive = pids.filter(isPidAlive);
    if (alive.length === 0) return fallback;
    const schedulerPid = pids.length > 1 ? pids[1] : pids[0];
    return { daemonOnline: true, cronScheduled: isPidAlive(schedulerPid) };
  } catch {
    return fallback;
  }
}

export async function GET() {
  const usePg = !!process.env.DATABASE_URL;
  const daemon = probeDaemon();
  const statusInfo = {
    uptimeSeconds: Math.floor(process.uptime()),
    hostname: os.hostname(),
    platform: os.platform(),
    nodeVersion: process.version,
    memoryUsageMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
    routesCount: 0,
    appsCount: 0,
    cronScheduled: daemon.cronScheduled,
    daemonOnline: daemon.daemonOnline,
    lastChecked: new Date().toISOString()
  };

  try {
    if (usePg) {
      const pgPool = new Pool({ connectionString: process.env.DATABASE_URL });
      const [routesRes, appsRes] = await Promise.all([
        pgPool.query('SELECT count(*) as cnt FROM routes').catch(() => ({ rows: [{ cnt: 0 }] })),
        pgPool.query('SELECT count(*) as cnt FROM processed_apps').catch(() => ({ rows: [{ cnt: 0 }] }))
      ]);
      await pgPool.end();
      statusInfo.routesCount = parseInt(routesRes.rows[0]?.cnt || 0, 10);
      statusInfo.appsCount = parseInt(appsRes.rows[0]?.cnt || 0, 10);
    } else {
      // Resolve DBs flexibly whether cwd is repo root or src/dashboard
      const routesDbCandidates = [
        path.resolve(process.cwd(), 'src/deployer/routes.db'),
        path.resolve(process.cwd(), '../../src/deployer/routes.db'),
        path.resolve(process.cwd(), '../deployer/routes.db'),
      ];
      const discoveryDbCandidates = [
        path.resolve(process.cwd(), 'src/discovery/discovery.db'),
        path.resolve(process.cwd(), '../../src/discovery/discovery.db'),
        path.resolve(process.cwd(), '../discovery/discovery.db'),
      ];
      const routesDbPath = routesDbCandidates.find((p) => fs.existsSync(p)) || routesDbCandidates[0];
      const discoveryDbPath = discoveryDbCandidates.find((p) => fs.existsSync(p)) || discoveryDbCandidates[0];

      if (fs.existsSync(routesDbPath)) {
        await new Promise((res) => {
          const db = new sqlite3.Database(routesDbPath);
          db.get('SELECT count(*) as cnt FROM routes', (err, row) => {
            db.close();
            if (!err && row) statusInfo.routesCount = row.cnt;
            res();
          });
        });
      }

      if (fs.existsSync(discoveryDbPath)) {
        await new Promise((res) => {
          const db = new sqlite3.Database(discoveryDbPath);
          db.get('SELECT count(*) as cnt FROM processed_apps', (err, row) => {
            db.close();
            if (!err && row) statusInfo.appsCount = row.cnt;
            res();
          });
        });
      }
    }

    return new Response(JSON.stringify(statusInfo), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message, ...statusInfo }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
