import { describe, it, expect } from 'vitest';
import { generateSpec, generateCode, runHealingLoop } from '../src/generator/index.js';

describe('Generator offline mock + honest healing', () => {
  it('mock widget stays offline while keeping staging substrings', async () => {
    const spec = await generateSpec({ name: 'Offline Widget', description: 'Offline mock check' });
    const code = await generateCode(spec);

    expect(code).toContain('Offline Widget');
    expect(code).toContain('tailwind');
    expect(code).toContain('ad-banner');

    expect(code).not.toContain('cdn.tailwindcss.com');
    expect(code).not.toContain('api.example.com');
    expect(code).not.toContain('fetch(');
  });

  it('heals the injected marker and fails invalid markup honestly', async () => {
    const spec = await generateSpec({ name: 'Offline Widget', description: 'Healing check' });
    const code = await generateCode(spec);

    const good = await runHealingLoop(code);
    expect(good.success).toBe(true);
    expect(good.attempts).toBe(1);

    const healed = await runHealingLoop(code + '\n// SYNTAX_ERROR');
    expect(healed.success).toBe(true);
    expect(healed.attempts).toBe(2);
    expect(healed.code).toContain('/* fixed */');

    const invalid = await runHealingLoop('plain text no markup');
    expect(invalid.success).toBe(false);
  });
});
