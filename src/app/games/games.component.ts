import {
  afterNextRender, afterRenderEffect, Component, computed, DestroyRef, ElementRef, inject, signal, viewChildren, ViewEncapsulation
} from '@angular/core';

import { PageNavComponent } from '../page-nav/page-nav.component';
import { WebringComponent } from '../webring/webring.component';
import { Game, GameOrigin } from './game';
import gamesJson from './games.json';

type SortKey = 'name' | 'rating' | 'year' | 'sizeMb';

const GAMES = gamesJson as Game[];

const ORIGIN_LABELS: Record<GameOrigin, string> = {
  original: 'Original',
  official: 'Official',
  clone: 'Clone',
  remake: 'Remake',
  inspired: 'Inspired'
};

@Component({
  selector: 'app-games',
  templateUrl: './games.component.html',
  // Tobii attaches its lightbox to <body>, so its stylesheet must not be scoped.
  styleUrls: ['../../../node_modules/@midzer/tobii/dist/tobii.min.css', './games.component.scss'],
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [PageNavComponent, WebringComponent]
})
export class GamesComponent {
  readonly total = GAMES.length;
  readonly genres = [...new Set(GAMES.map(game => game.genre))].sort();
  readonly hasSaves = GAMES.some(game => game.saves);
  readonly ratings = [5, 4, 3, 2];
  readonly sortOptions: { key: SortKey, label: string }[] = [
    { key: 'name', label: 'Name' },
    { key: 'rating', label: 'Rating' },
    { key: 'year', label: 'Year' },
    { key: 'sizeMb', label: 'Download size' }
  ];

  readonly search = signal('');
  readonly genre = signal('');
  readonly players = signal('');
  readonly minRating = signal(0);
  readonly mobileOnly = signal(false);
  readonly savesOnly = signal(false);
  readonly sortKey = signal<SortKey>('name');
  readonly descending = signal(false);

  readonly isFiltered = computed(() => !!(this.search().trim() || this.genre() || this.players()
    || this.minRating() || this.mobileOnly() || this.savesOnly()));

  readonly games = computed(() => {
    const term = this.search().trim().toLowerCase();
    const genre = this.genre();
    const players = this.players();

    return GAMES
      .filter(game =>
        (!term || `${game.name} ${game.basedOn ?? ''}`.toLowerCase().includes(term))
        && (!genre || game.genre === genre)
        && (players !== 'single' || game.singleplayer)
        && (players !== 'multi' || game.multiplayer)
        && (game.rating ?? 0) >= this.minRating()
        && (!this.mobileOnly() || game.mobile)
        && (!this.savesOnly() || game.saves))
      .sort((a, b) => this.compare(a, b));
  });

  private readonly screenshots = viewChildren<ElementRef<HTMLAnchorElement>>('screenshot');
  private readonly host = inject(ElementRef).nativeElement as HTMLElement;
  private readonly tobii = signal<any>(null);

  constructor() {
    let destroyed = false;

    afterNextRender(async () => {
      this.scrollToHash();
      const { default: Tobii } = await import('@midzer/tobii');
      if (!destroyed) {
        this.tobii.set(new Tobii({ selector: false }));
      }
    });

    afterRenderEffect(() => {
      const tobii = this.tobii();
      const slides = this.screenshots().map(ref => ref.nativeElement);
      if (tobii) {
        tobii.reset();
        slides.forEach(slide => tobii.add(slide));
      }
    });

    inject(DestroyRef).onDestroy(() => {
      destroyed = true;
      this.tobii()?.destroy();
    });
  }

  sortBy(key: SortKey): void {
    this.sortKey.set(key);
    // Best rated first is more useful than worst rated first.
    this.descending.set(key === 'rating');
  }

  resetFilters(): void {
    this.search.set('');
    this.genre.set('');
    this.players.set('');
    this.minRating.set(0);
    this.mobileOnly.set(false);
    this.savesOnly.set(false);
  }

  originLabel(game: Game): string {
    const label = ORIGIN_LABELS[game.origin];
    const basedOn = game.basedOn ? ` ${game.origin === 'inspired' ? 'by' : 'of'} ${game.basedOn}` : '';
    return label + basedOn + (game.year ? `, ${game.year}` : '');
  }

  playersLabel(game: Game): string {
    if (game.singleplayer && game.multiplayer) {
      return 'Single- and multiplayer';
    }
    return game.multiplayer ? 'Multiplayer' : 'Singleplayer';
  }

  isExternal(game: Game): boolean {
    return !game.play.startsWith('/');
  }

  private compare(a: Game, b: Game): number {
    const key = this.sortKey();
    const byName = a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
    const direction = this.descending() ? -1 : 1;
    if (key === 'name') {
      return byName * direction;
    }
    if (a[key] === null || b[key] === null) {
      return Number(a[key] === null) - Number(b[key] === null) || byName;
    }
    return (a[key] - b[key]) * direction || byName;
  }

  private scrollToHash(): void {
    const id = decodeURIComponent(window.location.hash.slice(1)).replace(/-+/g, '-');
    if (id) {
      this.host.querySelector('#' + CSS.escape(id))?.scrollIntoView();
    }
  }
}
