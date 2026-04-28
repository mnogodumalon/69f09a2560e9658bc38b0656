import type { Angebotserstellung } from './app';

export type EnrichedAngebotserstellung = Angebotserstellung & {
  kunde_refName: string;
  artikel_listeName: string;
};
