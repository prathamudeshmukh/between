import { EVENTS, type Emit } from './events';

/** Reports each story chapter once per visit, so the funnel counts readers rather than scroll passes. */
export class ChapterTracker {
  private readonly reached = new Set<number>();

  constructor(private readonly chapterIds: readonly string[], private readonly emit: Emit) {}

  reach(index: number): void {
    if (this.reached.has(index) || index < 0 || index >= this.chapterIds.length) return;
    this.reached.add(index);
    this.emit({ name: EVENTS.chapterReached, properties: { chapter: this.chapterIds[index], chapter_number: index + 1 } });
  }
}
