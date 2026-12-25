import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <h1>Seite nicht gefunden</h1>
    <p>Die angeforderte Seite existiert leider nicht.</p>
    <p><a routerLink="/">Zur Startseite</a></p>
  `,
})
export class NotFoundComponent {}
