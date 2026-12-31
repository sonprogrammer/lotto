export type ChanceRange = { expected: number; low: number; high: number };

/**
 * 공정한 추첨을 `drawCount`번 했을 때의 평균과 약 95%가 들어가는 범위를 계산합니다.
 * `probabilities[value]`는 한 회차에서 값이 `value`일 확률입니다.
 * 정규 근사에 연속성 보정(0.5)을 더해 회차가 적을 때 범위가 지나치게 좁아지지 않게 합니다.
 */
export function calculateChanceRange(
  drawCount: number,
  probabilities: readonly number[],
): ChanceRange {
  const mean = probabilities.reduce(
    (total, probability, value) => total + value * probability,
    0,
  );
  const variance = probabilities.reduce(
    (total, probability, value) => total + (value - mean) ** 2 * probability,
    0,
  );
  const expected = drawCount * mean;
  const margin = 1.96 * Math.sqrt(drawCount * variance) + 0.5;

  return {
    expected,
    low: Math.max(0, Math.ceil(expected - margin)),
    high: Math.floor(expected + margin),
  };
}
