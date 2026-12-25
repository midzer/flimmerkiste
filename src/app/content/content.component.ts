import { isPlatformBrowser } from '@angular/common';
import { Component, ElementRef, ViewEncapsulation, PLATFORM_ID, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Location } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { combineLatest } from 'rxjs';

import { MarkdownComponent } from 'ngx-markdown';

import { Blank2dashPipe } from '../blank2dash.pipe';
import { POSTS } from '../posts';
import { Post } from '../post';
import { slugify } from '../slugify';
import { WebmfilePipe } from '../webmfile.pipe';
import { Mp4filePipe } from '../mp4file.pipe';
import { Mp3filePipe } from '../mp3file.pipe';

@Component({
    selector: 'app-content',
    templateUrl: './content.component.html',
    styleUrls: ['./content.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: true,
    imports: [MarkdownComponent, Mp3filePipe, Mp4filePipe, WebmfilePipe, RouterLink, Blank2dashPipe]
})

export class ContentComponent {
  name = signal('');
  content = signal('');
  category = signal('');
  hasAudio: boolean = false;
  hasVideo: boolean = false;
  baseTitle: string = "Flimmerkiste";
  tocList: HTMLElement;
  showToc: boolean = false;
  currentIndex = -1;
  prevPost?: Post;
  nextPost?: Post;
  randomPost?: Post;

  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);
  private readonly titleService = inject(Title);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly host = inject(ElementRef).nativeElement as HTMLElement;

  constructor() {
    // The resolver already provided the content for the initial route.
    this.content.set(this.route.snapshot.data['content'] ?? '');
  }

  ngOnInit() {
    // Resolved by markdownResolver before the route activates.
    combineLatest([this.route.params, this.route.data]).subscribe(([params, data]) => {
      this.content.set(data['content'] ?? '');
      this.applyRouteMetadata(params['name'] ?? '');
    });
  }

  private applyRouteMetadata(name: string): void {
    this.name.set(name);
    this.category.set('');
    this.hasAudio = false;
    this.hasVideo = false;
    this.prevPost = undefined;
    this.nextPost = undefined;
    this.randomPost = undefined;
    this.currentIndex = POSTS.findIndex(post => slugify(post.name) === name);

    const post = this.currentIndex >= 0 ? POSTS[this.currentIndex] : undefined;
    let pageTitle = name;

    if (post) {
      pageTitle = post.name;
      this.category.set(post.category);
      this.hasAudio = post.category === 'DJ Sets' || post.category === 'Audio';
      this.hasVideo = post.category === 'Video';

      if (this.currentIndex > 0) {
        this.prevPost = POSTS[this.currentIndex - 1];
      }
      if (this.currentIndex < POSTS.length - 1) {
        this.nextPost = POSTS[this.currentIndex + 1];
      }

      const others = POSTS.filter((_, i) => i !== this.currentIndex);
      if (others.length) {
        this.randomPost = others[Math.floor(Math.random() * others.length)];
      }
    } else {
      const heading = this.content().match(/^#\s+(.+)$/m);
      if (heading) {
        pageTitle = heading[1].trim();
      }
    }

    this.titleService.setTitle(pageTitle + ' | ' + this.baseTitle);
  }

  onLoad(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    if (this.hasAudio) {
      const audio = this.host.querySelector('audio');
      const items = Array.from(this.host.querySelectorAll<HTMLLIElement>('ol > li'));
      items.forEach(item => {
        const duration = item.textContent.substring(0, 7);
        const span = document.createElement('span');
        span.className = 'jump';
        span.textContent = duration;
        span.addEventListener('click', event => {
          event.preventDefault();
          if (audio.readyState === 4) {
            audio.currentTime = this.convertDurationtoSeconds(duration);
          }
          if (audio.paused) {
            audio.play();
          }
        }, false);
        item.textContent = item.textContent.substring(7);
        item.insertAdjacentElement('afterbegin', span);
      });
    }
    const hash = window.location.hash;
    if (hash) {
      const id = window.decodeURIComponent(hash).replace('#', '');
      const element = this.host.querySelector('#' + CSS.escape(id));
      if (element) {
        element.scrollIntoView();
      }
    }
    const elements = this.host.querySelectorAll('h2[id], h3[id], h4[id]');
    elements.forEach(element => {
      const anchor = document.createElement('a');
      anchor.className = 'anchor-link';
      anchor.href = window.location.origin + window.location.pathname + '#' + element.id;
      anchor.textContent = '#';
      element.append(anchor);
    });
    if (this.tocList) {
      this.tocList.innerHTML = '';
      this.generateTocList();
    }
  }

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

  toggle(): void {
    this.showToc = !this.showToc;
    if (!this.tocList) {
      this.generateTocList();
    }
  }

  generateTocList(): void {
    this.tocList = this.host.querySelector<HTMLElement>('.toc');
    let currentH2Li = null;
    const elements = this.host.querySelectorAll('h2[id],h3[id],h4[id]');
    elements.forEach(element => {
      if (element.tagName === 'H2') {
        currentH2Li = this.createTocElement(element);
        this.tocList.appendChild(currentH2Li);
      }
      else if (element.tagName === 'H3') {
        let sublist = currentH2Li.querySelector('ul');
        if (!sublist) {
          sublist = document.createElement('ul');
          currentH2Li.appendChild(sublist);
        }
        sublist.appendChild(this.createTocElement(element));
      }
    });
  }

  createTocElement(element: Element): HTMLLIElement {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `#${element.id}`;
    a.textContent = element.textContent.replace('#' ,'');
    li.appendChild(a);

    return li;
  }

  convertDurationtoSeconds(duration: string): number {
    const [hours, minutes, seconds] = duration.split(':');
    return Number(hours) * 60 * 60 + Number(minutes) * 60 + Number(seconds);
  }
}
