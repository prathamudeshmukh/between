import { describe, expect, it, vi } from 'vitest';
import { ChapterTracker } from './chapters';
import { EVENTS } from './events';

const CHAPTERS = ['random', 'gaps', 'wind'];

function trackerWithSpy() {
  const emit = vi.fn();
  return { emit, tracker: new ChapterTracker(CHAPTERS, emit) };
}

describe('ChapterTracker', () => {
  it('reports a chapter the first time the reader reaches it', () => {
    const { emit, tracker } = trackerWithSpy();

    tracker.reach(1);

    expect(emit).toHaveBeenCalledWith({ name: EVENTS.chapterReached, properties: { chapter: 'gaps', chapter_number: 2 } });
  });

  it('reports each chapter only once, however often the reader scrolls past it', () => {
    const { emit, tracker } = trackerWithSpy();

    [0, 0, 1, 0, 1, 2, 2].forEach((index) => tracker.reach(index));

    expect(emit).toHaveBeenCalledTimes(3);
  });

  it('ignores indices outside the story', () => {
    const { emit, tracker } = trackerWithSpy();

    tracker.reach(-1);
    tracker.reach(CHAPTERS.length);

    expect(emit).not.toHaveBeenCalled();
  });
});
