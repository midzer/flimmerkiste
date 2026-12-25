import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, map, of } from 'rxjs';

const NOT_FOUND_MARKDOWN = `# Seite nicht gefunden

Die angeforderte Seite existiert leider nicht.

[Zur Startseite](/)`;

/**
 * Loads the markdown for a content page before the route is activated, so
 * ContentComponent always renders complete content instead of an empty shell.
 */
export const markdownResolver: ResolveFn<string> = (route) => {
  const http = inject(HttpClient);
  const name = route.paramMap.get('name');

  return http.get(`/assets/markdown/${name}.md`, {
    responseType: 'text',
    observe: 'response'
  }).pipe(
    map(response => {
      const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
      const body = response.body ?? '';
      // Some dev/fallback servers return index.html for a missing .md file,
      // and the HTTP transfer cache may drop that response's headers.
      const fallbackHtml = /^\s*<!doctype html/i.test(body) || /^\s*<html[\s>]/i.test(body);
      return contentType.includes('text/html') || fallbackHtml || !body.trim()
        ? NOT_FOUND_MARKDOWN
        : body;
    }),
    catchError(() => of(NOT_FOUND_MARKDOWN))
  );
};
