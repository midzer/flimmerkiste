import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-page-nav',
  standalone: true,
  template: `
    <nav>
      <button (click)="goBack()" title="Go back"><img src="/assets/icons/arrow-back.svg" width="24" height="24" alt="Arrow back"></button>
      <button (click)="share($event)" title="Share page"><img src="/assets/icons/share.svg" width="24" height="24" alt="Share"></button>
    </nav>
  `,
  styles: `
    :host {
      display: block;
      position: sticky;
      top: 0;
      z-index: 1;
      margin-bottom: 1rem;
      background-color: var(--bgcolor);
    }

    nav {
      display: flex;
      justify-content: space-between;
    }
  `,
})
export class PageNavComponent {
  private readonly location = inject(Location);
  private readonly titleService = inject(Title);

  goBack(): void {
    this.location.back();
  }

  share(event): void {
    if (navigator.share) {
      navigator.share({
        title: this.titleService.getTitle(),
        url: window.location.href
      })
      .then(() => console.log('Successful share'))
      .catch((error) => console.log('Error sharing', error));
    }
    else {
      navigator.clipboard.writeText(window.location.href);
    }
    const img = event.target.firstElementChild;
    const iconPath = '/assets/icons/';
    img.src = iconPath + 'clipboard-check.svg';
    setTimeout(() => {
      img.src = iconPath + 'share.svg';
    }, 1337);
  }
}
