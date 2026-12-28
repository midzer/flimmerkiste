import { Component } from '@angular/core';

@Component({
  selector: 'app-webring',
  standalone: true,
  template: `
    <a href="https://human-made.site/"><b>human</b>-made webring</a>
    <div>
      <a href="https://human-made.site?prev&referer=https://midzer.de">prev</a> | <a href="https://human-made.site?random&referer=https://midzer.de">random</a> | <a href="https://human-made.site?next&referer=https://midzer.de">next</a>
    </div>
  `,
})
export class WebringComponent {}
