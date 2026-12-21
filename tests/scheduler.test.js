import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'module';

// Scheduler core is CommonJS (require('node-cron')); the ESM namespace
// import is a different object identity, so spy the CJS exports object
// that scheduler.js actually receives. Assertions are unchanged.
const require = createRequire(import.meta.url);
const cron = require('node-cron');

import * as schedulerPkg from '../src/scheduler.js';

describe('Scheduler Module', () => {

  it('should explicitly register the node-cron daemon correctly', () => {
     const cronSpy = vi.spyOn(cron, 'schedule').mockImplementation(() => {
        return { start: vi.fn(), stop: vi.fn() };
     });

     schedulerPkg.startScheduler();

     expect(cronSpy).toHaveBeenCalled();
     // Ensure it registers the 6-hour interval
     expect(cronSpy).toHaveBeenCalledWith('0 */6 * * *', expect.any(Function));

     cronSpy.mockRestore();
  });

});
