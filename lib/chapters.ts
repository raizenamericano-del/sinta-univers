export type ChapterId =
  | 'prologue'
  | 'morph'
  | 'constellation'
  | 'letter'
  | 'heartbeat'
  | 'planet'
  | 'portal'
  | 'wishes'
  | 'birthday'
  | 'finale';

export type Chapter = {
  id: ChapterId;
  label: string;
  nav: string;
  three: boolean;
};

/** Urutan chapter = urutan filmnya. */
export const CHAPTERS: Chapter[] = [
  { id: 'prologue', label: 'A Universe Full of Stars', nav: 'Prolog', three: true },
  { id: 'morph', label: 'Star Heart Formation', nav: 'Hati', three: true },
  { id: 'constellation', label: 'Constellation of Love', nav: 'Konstelasi', three: false },
  { id: 'letter', label: 'A Letter Written in Light', nav: 'Surat', three: true },
  { id: 'heartbeat', label: 'The Heartbeat Galaxy', nav: 'Galaksi', three: true },
  { id: 'planet', label: 'The Planet of Sinta', nav: 'Planet', three: true },
  { id: 'portal', label: '3D Heart Portal', nav: 'Portal', three: true },
  { id: 'wishes', label: 'Make a Wish', nav: 'Harapan', three: false },
  { id: 'birthday', label: 'The 20th Birthday', nav: 'Ulang Tahun', three: true },
  { id: 'finale', label: 'Favorite Universe', nav: 'Finale', three: true }
];

export const chapterIndex = (id: ChapterId) => CHAPTERS.findIndex((c) => c.id === id);
