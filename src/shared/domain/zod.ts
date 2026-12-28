import { z } from 'zod';

// Zod would otherwise probe `new Function`, which the Content Security Policy reports.
// Schemas import `z` from here, so the setting is in place before any of them is built.
z.config({ jitless: true });

export { z };
