import { distanceM } from '@/utils/distance';

describe('distanceM', () => {
  it('returns 0 for identical coordinates', () => {
    expect(distanceM(8.4542, 124.6319, 8.4542, 124.6319)).toBe(0);
  });

  it('computes accurate meter distance within and beyond 200 m', () => {
    // Roughly 111 m north (~0.001 degree latitude)
    const nearby = distanceM(8.4542, 124.6319, 8.4552, 124.6319);
    expect(nearby).toBeGreaterThan(100);
    expect(nearby).toBeLessThan(125);

    // Roughly 555 m north (~0.005 degree latitude)
    const far = distanceM(8.4542, 124.6319, 8.4592, 124.6319);
    expect(far).toBeGreaterThan(500);
    expect(far).toBeLessThan(600);
  });
});
