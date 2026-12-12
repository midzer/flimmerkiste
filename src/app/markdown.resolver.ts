import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';

/**
 * Loads the markdown for a content page before the route is activated, so
 * ContentComponent always renders complete content instead of an empty shell.
 */
export const markdownResolver: ResolveFn<string> = (route) => {
  const http = inject(HttpClient);
  const name = route.paramMap.get('name');

  return http.get(`/assets/markdown/${name}.md`, { responseType: 'text' });
};
