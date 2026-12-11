import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: '',
    renderMode: RenderMode.Prerender,
  },
  {
    path: ':name',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      const markdownDir = join(process.cwd(), 'src', 'assets', 'markdown');

      return readdirSync(markdownDir, { withFileTypes: true })
        .filter(entry => entry.isFile() && entry.name.endsWith('.md'))
        .map(entry => ({ name: entry.name.slice(0, -'.md'.length) }))
        .sort((a, b) => a.name.localeCompare(b.name));
    },
  }
];
