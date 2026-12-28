export type GameOrigin = 'original' | 'official' | 'clone' | 'remake' | 'inspired';

export interface Game {
  id: string;
  name: string;
  origin: GameOrigin;
  basedOn: string | null;
  year: number | null;
  genre: string;
  singleplayer: boolean;
  multiplayer: boolean;
  rating: number | null;
  mobile: boolean;
  saves: boolean | null;
  webgl2: boolean;
  sizeMb: number | null;
  play: string | null;
  repo: string | null;
  wiki: string | null;
  screenshot: boolean;
}
