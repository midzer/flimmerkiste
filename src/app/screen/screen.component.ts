import { isPlatformBrowser } from '@angular/common';
import { Component, ElementRef, PLATFORM_ID, inject, afterNextRender } from '@angular/core';
import { RouterLinkActive, RouterLink, RouterOutlet, Router, NavigationEnd } from '@angular/router';

import { MENU } from '../menu';

@Component({
    selector: 'app-screen',
    templateUrl: './screen.component.html',
    styleUrls: ['./screen.component.scss'],
    standalone: true,
    imports: [RouterLinkActive, RouterLink, RouterOutlet],
    host: {
      'tabindex': '-1',
      '(scroll)': 'onScroll()'
    }
})

export class ScreenComponent {
  menu = MENU;

  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly host = inject(ElementRef).nativeElement;

  constructor() {
    afterNextRender(() => this.host.focus());
  }

  ngOnInit() {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd && isPlatformBrowser(this.platformId)) {
        this.host.scrollTo({ top: 0 });
      }
    });
  }

  onScroll(): void {}

  scrollToTop(): void {
    this.host.scrollTo({ top: 0 });
  }
}
