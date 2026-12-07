import { beforeEach } from 'vitest';
import { playedNotes } from './stubs/tone.js';

beforeEach(() => {
  playedNotes.mockClear();
});
