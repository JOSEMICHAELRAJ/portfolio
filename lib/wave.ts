/**
 * Detects a hand wave: an open palm whose wrist swings left-right at least
 * three times within ~1.5 seconds, over a wide enough range.
 */
export class WaveDetector {
  private pts: { x: number; t: number }[] = [];

  reset() {
    this.pts = [];
  }

  /** x is the wrist x position (0..1); t is a timestamp in ms. */
  push(x: number, t: number, palmOpen: boolean): boolean {
    if (!palmOpen) {
      this.pts = [];
      return false;
    }
    this.pts.push({ x, t });
    this.pts = this.pts.filter((p) => t - p.t < 1500);
    if (this.pts.length < 6) return false;

    let reversals = 0;
    let dir = 0;
    let min = 1;
    let max = 0;
    for (let i = 1; i < this.pts.length; i++) {
      const dx = this.pts[i].x - this.pts[i - 1].x;
      min = Math.min(min, this.pts[i].x);
      max = Math.max(max, this.pts[i].x);
      if (Math.abs(dx) < 0.008) continue;
      const d = Math.sign(dx);
      if (dir && d !== dir) reversals++;
      dir = d;
    }
    if (reversals >= 3 && max - min > 0.1) {
      this.pts = [];
      return true;
    }
    return false;
  }
}

/** The 21-point hand skeleton, as index pairs. */
export const HAND_BONES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];
