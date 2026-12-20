import test from "node:test";
import assert from "node:assert/strict";
import { checks } from "./validation";
import { speed, solve, hazard } from "./zermelo";
import { radar } from "./radarPhysics";
import { rates, evidence } from "./bayesianFusion";
import { channel, tide } from "./flowField";
test("numerical integrations and clear-air range agree with analytic values", () => {
  for (const [name, x, y] of checks()) assert.ok(Math.abs(x - y) < 0.011, name);
});
test("77 GHz illustrative head envelope, fog and rain", () => {
  for (const [gain, range] of [
    [12, 49.63],
    [20, 124.67],
  ]) {
    assert.ok(Math.abs(radar(gain, 0, 0).range - range) < 0.1);
    assert.ok(radar(gain, 100, 0).range < range);
    assert.ok(radar(gain, 0, 50).range < range);
  }
});
test("M2 current reverses and synthetic thalweg stays finite", () => {
  assert.equal(tide(0), 0);
  assert.equal(tide(12.42 / 4), 1.2);
  assert.equal(tide(12.42 * 0.75), -1.2);
  assert.ok(channel(0.8).every(Number.isFinite));
});
test("infeasible headings, hazard cutoff and still water ETA", () => {
  assert.ok(Number.isFinite(solve(1.2, 0.7).eta));
  assert.equal(speed(2, 0, 0, 1, 0.7), 0);
  assert.ok(hazard(0.8, -1, 0.8));
  assert.ok(Math.abs(solve(0, 0.7).eta - 24 / 0.7) < 1e-6);
});
test("anchored downstream mismatch is not cross-stream intent", () => {
  const a = evidence(5, 1, 0, 3);
  assert.equal(a.down, -1);
  assert.equal(a.cross, 0);
  assert.ok(a.p < evidence(0, 1, 0, 3).p);
  assert.ok(Math.abs(rates(300, 3, 70, 90, 3)[1].fa - 0.27) < 0.00001);
});
