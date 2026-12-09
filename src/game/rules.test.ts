import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STARTING_CAPITAL_RM,
  completeMissionState,
  createInitialGameState,
  evaluateAssetLiabilityItem,
  evaluateDocumentCard,
  evaluateProtectionChoice,
  evaluateSavingsRewardType,
  evaluateShopCard,
  evaluateTamuScenario,
  formatRM,
  getCompletedCount,
  isAllMissionsComplete,
  isMissionUnlocked,
  simulateOneYearSavings,
} from './rules';

test('initial game state starts with RM 100 and 0 completed missions', () => {
  const state = createInitialGameState(false);
  assert.equal(state.tabungRM, STARTING_CAPITAL_RM);
  assert.equal(state.screen, 'title');
  assert.equal(state.projectorMode, false);
  assert.equal(state.teacherMode, false);
  assert.equal(getCompletedCount(state.missions), 0);
  assert.equal(isMissionUnlocked(1, state.missions), true);
  assert.equal(isMissionUnlocked(2, state.missions), false);
  assert.equal(isMissionUnlocked(6, state.missions, true), true);
});

test('autostart flag skips title screen directly to village map', () => {
  const state = createInitialGameState(true);
  assert.equal(state.screen, 'map');
  assert.equal(formatRM(state.tabungRM), 'RM 100.00');
});

test('Misi 1 evaluates sunny Untung RM 15 and rainy Rugi RM 8 without harsh penalty on mistakes', () => {
  const wrongSunny = evaluateTamuScenario('sunny', 'rugi', 15);
  assert.equal(wrongSunny.correct, false);
  assert.equal(wrongSunny.rewardRM, 0);

  const rightSunny = evaluateTamuScenario('sunny', 'untung', 15);
  assert.equal(rightSunny.correct, true);
  assert.equal(rightSunny.rewardRM, 15);

  const wrongRainy = evaluateTamuScenario('rainy', 'untung', 8);
  assert.equal(wrongRainy.correct, false);

  const rightRainy = evaluateTamuScenario('rainy', 'rugi', 8);
  assert.equal(rightRainy.correct, true);
  assert.equal(rightRainy.rewardRM, 12);
});

test('Misi 2 matches Diskaun, Rebat, and Baucar accurately', () => {
  assert.equal(evaluateShopCard('beg', 'Diskaun').correct, true);
  assert.equal(evaluateShopCard('beg', 'Baucar').correct, false);
  assert.equal(evaluateShopCard('kebun', 'Rebat').correct, true);
  assert.equal(evaluateShopCard('dapur', 'Baucar').correct, true);
});

test('Misi 3 classifies Invois, Bil, Resit, and Cukai Perkhidmatan', () => {
  assert.equal(evaluateDocumentCard('stok', 'Invois').correct, true);
  assert.equal(evaluateDocumentCard('stok', 'Resit').correct, false);
  assert.equal(evaluateDocumentCard('elektrik', 'Bil').correct, true);
  assert.equal(evaluateDocumentCard('runcit', 'Resit').correct, true);
  assert.equal(evaluateDocumentCard('restoran', 'Cukai Perkhidmatan').correct, true);
});

test('Misi 4 calculates 1-year savings simulation and validates Faedah vs Dividen', () => {
  const sim = simulateOneYearSavings(100, 3, 100, 6);
  assert.equal(sim.bankInterest, 3);
  assert.equal(sim.bankTotal, 103);
  assert.equal(sim.koperasiDividend, 6);
  assert.equal(sim.koperasiTotal, 106);

  assert.equal(evaluateSavingsRewardType('Faedah', 'Dividen').correct, true);
  assert.equal(evaluateSavingsRewardType('Dividen', 'Faedah').correct, false);
});

test('Misi 5 sorts Aset and Liabiliti items accurately', () => {
  assert.equal(evaluateAssetLiabilityItem('Aset', 'Aset', 'Tanah Kebun').correct, true);
  assert.equal(evaluateAssetLiabilityItem('Liabiliti', 'Aset', 'Pinjaman Bank').correct, false);
  assert.equal(evaluateAssetLiabilityItem('Liabiliti', 'Liabiliti', 'Pinjaman Bank').correct, true);
});

test('Misi 6 evaluates flood protection decision and Takaful concept', () => {
  assert.equal(evaluateProtectionChoice('decision', 'protected').correct, true);
  assert.equal(evaluateProtectionChoice('decision', 'unprotected').correct, false);
  assert.equal(evaluateProtectionChoice('concept', 'takaful_syariah').correct, true);
  assert.equal(evaluateProtectionChoice('concept', 'insurans_syariah').correct, false);
});

test('completing all 6 missions unlocks victory and prevents duplicate RM farming on replay', () => {
  let state = createInitialGameState(true);
  for (const id of [1, 2, 3, 4, 5, 6] as const) {
    state = completeMissionState(state, id, 20, 100, false);
  }
  assert.equal(isAllMissionsComplete(state.missions), true);
  assert.equal(state.tabungRM, 220);

  // Replaying mission 1 should not add duplicate RM
  state = completeMissionState(state, 1, 20, 100, false);
  assert.equal(state.tabungRM, 220);
});
