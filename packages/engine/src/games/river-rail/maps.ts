/**
 * The three circuits you can play. Places are real, positions are schematic: moved apart so that
 * every town can be tapped on a phone. Town, market and garden ids are unique across all maps, so an
 * id alone says which map it is on.
 *
 * Every map has the same make-up, so one deck and one set of buyers fits them all: 13 towns for any
 * player count, 2 more with town cards from three players, 3 more from four, 2 tea gardens and 5
 * market towns.
 */
import type { Kind } from './data';

/** Which player counts use a place: 2 = always, 3 = three or more, 4 = four only. */
export type MinPlayers = 2 | 3 | 4;

export interface Town {
  readonly id: string;
  readonly name: string;
  /** Position on a 400 × 630 portrait map. */
  readonly x: number;
  readonly y: number;
  /** Each building space lists the industries it takes. */
  readonly slots: readonly (readonly Kind[])[];
  /** Town cards are in the deck from this many players. You may build there at any count. */
  readonly cardsFrom: MinPlayers;
  /** A tea garden: no town card, so only a tea or wild industry card builds here. */
  readonly garden?: true;
}

export type Bonus = 'money' | 'income' | 'vp';

export interface Market {
  readonly id: string;
  readonly name: string;
  readonly x: number;
  readonly y: number;
  /** Buyer spaces. Each gets one buyer tile and, unless it is blank, one chest of tea. */
  readonly slots: number;
  readonly from: MinPlayers;
  /** For using this market's own tea. */
  readonly bonus: Bonus;
  readonly amount: number;
}

export interface Line {
  readonly id: string;
  readonly a: string;
  readonly b: string;
}

export const MAP_IDS = ['west', 'south', 'north'] as const;
export type MapId = (typeof MAP_IDS)[number];

export interface GameMap {
  readonly id: MapId;
  readonly name: string;
  readonly towns: readonly Town[];
  readonly markets: readonly Market[];
  readonly lines: readonly Line[];
  /** Rivers, as SVG paths, for a sense of place only. */
  readonly rivers: readonly { readonly name: string; readonly d: string }[];
}

const SHORT: Readonly<Record<string, Kind>> = {
  c: 'coal',
  i: 'iron',
  t: 'tea',
  x: 'textile',
  w: 'workshop',
  s: 'silk',
};
/** 'w it' = a workshop space, then a space for ironworks or tea. */
const spaces = (text: string): readonly (readonly Kind[])[] =>
  text.split(' ').map((s) =>
    s.split(/(?=.)/).map((k) => {
      const kind = SHORT[k];
      if (!kind) throw new Error(`river_rail: unknown industry ${k}`);
      return kind;
    }),
  );
const id = (name: string) => name.toLowerCase();

const town = (
  name: string,
  x: number,
  y: number,
  slots: string,
  cardsFrom: MinPlayers = 2,
): Town => ({ id: id(name), name, x, y, slots: spaces(slots), cardsFrom });
const garden = (name: string, x: number, y: number): Town => ({
  ...town(name, x, y, 't'),
  garden: true,
});
const market = (
  name: string,
  x: number,
  y: number,
  slots: number,
  from: MinPlayers,
  bonus: Bonus,
  amount: number,
): Market => ({ id: id(name), name, x, y, slots, from, bonus, amount });
/** 'Mumbai: Surat, Pune' = a route from Mumbai to each of the others. */
const routes = (text: string): readonly Line[] =>
  text
    .trim()
    .split('\n')
    .flatMap((row) => {
      const [from = '', to = ''] = row.split(':');
      const a = id(from.trim());
      return to.split(',').map((name) => {
        const b = id(name.trim());
        return { id: `${a}-${b}`, a, b };
      });
    });

const WEST: GameMap = {
  id: 'west',
  name: 'Maharashtra, Gujarat & Karnataka',
  towns: [
    town('Rajkot', 128, 70, 'w xc', 4),
    town('Bhavnagar', 142, 146, 'x wt', 4),
    town('Patan', 232, 36, 's x', 4),
    town('Ahmedabad', 240, 108, 'x xw s'),
    town('Vadodara', 262, 180, 'w i'),
    town('Surat', 146, 222, 's xt'),
    town('Jalgaon', 266, 252, 'x c'),
    town('Nashik', 160, 296, 'w xt'),
    town('Chandrapur', 346, 310, 'c c i'),
    town('Paithan', 246, 328, 's xw'),
    town('Pune', 146, 374, 'w i xw'),
    town('Solapur', 268, 404, 'x wc'),
    town('Kolhapur', 158, 452, 'x wt'),
    town('Belagavi', 88, 520, 'i st'),
    town('Hubballi', 204, 526, 'x w'),
    town('Ballari', 310, 480, 'i c'),
    town('Shivamogga', 160, 594, 'ic t', 3),
    town('Mysuru', 254, 594, 's xt', 3),
    garden('Panhala', 46, 446),
    garden('Sandur', 366, 420),
  ],
  markets: [
    market('Mumbai', 44, 310, 2, 2, 'money', 6),
    market('Nagpur', 356, 218, 2, 2, 'income', 2),
    market('Bengaluru', 350, 602, 1, 2, 'vp', 3),
    market('Mangaluru', 44, 594, 2, 3, 'vp', 3),
    market('Mandvi', 38, 48, 2, 4, 'income', 3),
  ],
  lines: routes(`
    Mandvi: Rajkot
    Patan: Rajkot, Ahmedabad
    Bhavnagar: Rajkot, Ahmedabad, Surat
    Vadodara: Ahmedabad, Surat, Jalgaon
    Mumbai: Surat, Nashik, Pune
    Nashik: Surat, Jalgaon, Pune
    Nagpur: Jalgaon, Chandrapur
    Paithan: Jalgaon, Chandrapur, Pune, Solapur
    Solapur: Pune, Kolhapur, Ballari
    Kolhapur: Pune, Panhala, Belagavi, Hubballi
    Hubballi: Belagavi, Ballari, Shivamogga
    Ballari: Sandur, Bengaluru
    Mangaluru: Belagavi, Shivamogga
    Mysuru: Shivamogga, Bengaluru
  `),
  rivers: [
    { name: 'Narmada', d: 'M440 126 C330 150 300 220 200 190 S60 190 -40 184' },
    { name: 'Krishna', d: 'M96 416 C170 410 210 480 270 446 S360 420 440 430' },
  ],
};

const SOUTH: GameMap = {
  id: 'south',
  name: 'Tamil Nadu & Andhra',
  towns: [
    town('Vizianagaram', 238, 40, 'x ic', 4),
    town('Rajahmundry', 252, 110, 'w xt', 4),
    town('Kakinada', 352, 134, 'x t', 4),
    town('Singareni', 144, 78, 'c c'),
    town('Vijayawada', 204, 180, 'w x iw'),
    town('Kurnool', 82, 190, 'i c'),
    town('Dharmavaram', 50, 278, 's x'),
    town('Kadapa', 152, 262, 'c wx'),
    town('Nellore', 268, 256, 'x tw'),
    town('Tirupati', 206, 332, 'st w'),
    town('Kanchipuram', 268, 400, 's x'),
    town('Vellore', 124, 364, 'w xt'),
    town('Salem', 108, 438, 'i xw s'),
    town('Coimbatore', 62, 514, 'x w xt'),
    town('Neyveli', 244, 470, 'c c'),
    town('Tiruchi', 172, 518, 'w ix'),
    town('Madurai', 124, 590, 'x st', 3),
    town('Thanjavur', 298, 542, 's w', 3),
    garden('Araku', 356, 216),
    garden('Nilgiris', 34, 364),
  ],
  markets: [
    market('Chennai', 350, 334, 2, 2, 'money', 6),
    market('Hyderabad', 40, 104, 2, 2, 'income', 2),
    market('Nagapattinam', 352, 474, 1, 2, 'vp', 3),
    market('Thoothukudi', 210, 600, 2, 3, 'vp', 3),
    market('Vizag', 350, 48, 2, 4, 'income', 3),
  ],
  lines: routes(`
    Vizag: Vizianagaram, Kakinada
    Rajahmundry: Vizianagaram, Kakinada, Vijayawada
    Singareni: Hyderabad, Vijayawada, Kurnool
    Kurnool: Hyderabad, Vijayawada, Dharmavaram, Kadapa
    Vijayawada: Araku, Nellore
    Kadapa: Nellore, Tirupati, Dharmavaram
    Vellore: Dharmavaram, Tirupati, Salem, Kanchipuram
    Chennai: Nellore, Tirupati, Kanchipuram
    Salem: Nilgiris, Coimbatore, Neyveli, Tiruchi
    Neyveli: Kanchipuram, Tiruchi, Nagapattinam
    Tiruchi: Coimbatore, Madurai, Thanjavur
    Thanjavur: Nagapattinam, Thoothukudi
    Madurai: Coimbatore, Thoothukudi
  `),
  rivers: [
    { name: 'Krishna', d: 'M-40 150 C60 140 130 230 220 220 S300 190 440 190' },
    { name: 'Kaveri', d: 'M-40 470 C60 470 120 480 200 496 S320 540 440 536' },
  ],
};

const NORTH: GameMap = {
  id: 'north',
  name: 'Delhi NCR & Uttar Pradesh',
  towns: [
    town('Muzaffarnagar', 152, 44, 'x wt', 4),
    town('Moradabad', 252, 88, 'w ic', 4),
    town('Bareilly', 344, 134, 'x st', 4),
    town('Meerut', 150, 114, 'w x'),
    town('Ghaziabad', 152, 186, 'i xw'),
    town('Faridabad', 50, 240, 'ci w'),
    town('Aligarh', 220, 250, 'w c'),
    town('Shahjahanpur', 336, 222, 's xt'),
    town('Agra', 96, 314, 's i xw'),
    town('Firozabad', 200, 332, 'w xt'),
    town('Lucknow', 302, 294, 'x s'),
    town('Kanpur', 180, 410, 'x w xi'),
    town('Ayodhya', 278, 410, 'x wt'),
    town('Prayagraj', 220, 490, 'i wx'),
    town('Varanasi', 336, 478, 's x'),
    town('Singrauli', 236, 590, 'c c'),
    town('Kalpi', 76, 456, 'x ct', 3),
    town('Banda', 132, 534, 'i wc', 3),
    garden('Chambal', 38, 378),
    garden('Terai', 254, 168),
  ],
  markets: [
    market('Delhi', 46, 154, 2, 2, 'money', 6),
    market('Mirzapur', 348, 574, 2, 2, 'income', 2),
    market('Gorakhpur', 362, 366, 1, 2, 'vp', 3),
    market('Jhansi', 40, 572, 2, 3, 'vp', 3),
    market('Saharanpur', 40, 48, 2, 4, 'income', 3),
  ],
  lines: routes(`
    Saharanpur: Muzaffarnagar, Meerut
    Meerut: Muzaffarnagar, Moradabad, Delhi, Ghaziabad
    Bareilly: Moradabad, Shahjahanpur
    Delhi: Ghaziabad, Faridabad
    Ghaziabad: Terai, Aligarh
    Agra: Faridabad, Aligarh, Firozabad, Chambal
    Aligarh: Shahjahanpur, Firozabad
    Lucknow: Shahjahanpur, Firozabad, Kanpur, Ayodhya, Gorakhpur
    Kanpur: Firozabad, Kalpi, Prayagraj
    Ayodhya: Gorakhpur, Varanasi
    Prayagraj: Banda, Varanasi, Singrauli
    Mirzapur: Varanasi, Singrauli, Prayagraj
    Banda: Kalpi, Jhansi, Singrauli
    Jhansi: Kalpi
  `),
  rivers: [
    { name: 'Yamuna', d: 'M96 -40 C110 120 90 200 110 270 S130 420 150 470 S200 530 260 530' },
    { name: 'Ganga', d: 'M200 -40 C190 110 280 200 260 290 S230 440 280 520 S360 530 440 540' },
  ],
};

export const MAPS: Readonly<Record<MapId, GameMap>> = {
  west: WEST,
  south: SOUTH,
  north: NORTH,
};
