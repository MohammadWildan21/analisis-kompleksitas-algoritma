import assert from 'node:assert/strict';
import test from 'node:test';
import {
  STEP_CATEGORY_LABELS,
  enforceGradingInvariants,
  validatePhotoPayloads,
  type GradeResult,
  type StepCategory,
} from './fotoJawabanLogic';
import {
  DEFAULT_CROP,
  clampCrop,
  estimateDataUrlBytes,
  formatKB,
  rotateNext,
  stripDataUrlPrefix,
} from './imageUtils';

function makeBaseGrade(overrides: Partial<GradeResult> = {}): GradeResult {
  const categories = Object.keys(STEP_CATEGORY_LABELS) as StepCategory[];
  return {
    overallSummary: 'Uji penilaian',
    alternativeMethodAccepted: false,
    firstWrongLine: '  ',
    firstWrongReason: '',
    firstWrongFix: '',
    methodScore: 8,
    methodMax: 8,
    finalAnswerScore: 2,
    finalAnswerMax: 2,
    finalAnswerCorrect: true,
    steps: categories.map((category) => ({
      category,
      label: STEP_CATEGORY_LABELS[category],
      status: 'benar',
      studentLine: '',
      explanation: '',
      correction: '',
    })),
    aiDisclaimer: '',
    ...overrides,
  };
}

test('enforceGradingInvariants prevents full score when method step is wrong even if final answer matches', () => {
  const base = makeBaseGrade();
  base.steps = base.steps.map((s) =>
    s.category === 'aljabar' ? { ...s, status: 'salah' } : s
  );

  const out = enforceGradingInvariants(base);
  assert.ok(out.methodScore < out.methodMax);
  assert.ok(out.methodScore + out.finalAnswerScore < out.methodMax + out.finalAnswerMax);
  assert.equal(out.finalAnswerScore, 2);
  assert.equal(out.firstWrongLine, null);
  assert.ok(out.aiDisclaimer.length > 0);
});

test('enforceGradingInvariants keeps full score when all steps are correct', () => {
  const out = enforceGradingInvariants(makeBaseGrade());
  assert.equal(out.methodScore, 8);
  assert.equal(out.finalAnswerScore, 2);
  assert.equal(out.firstWrongLine, null);
});

test('enforceGradingInvariants clamps out-of-range scores', () => {
  const out = enforceGradingInvariants(
    makeBaseGrade({ methodScore: 99, methodMax: 10, finalAnswerScore: -5, finalAnswerMax: 4 })
  );
  assert.equal(out.methodScore, 10);
  assert.equal(out.finalAnswerScore, 0);
});

test('validatePhotoPayloads accepts valid JPEG/PNG/WebP and rejects invalid inputs', () => {
  const valid = validatePhotoPayloads([
    { mimeType: 'image/jpeg', data: 'aGVsbG8=' },
    { mimeType: 'image/png', data: 'iVBORw0KGgo=' },
    { mimeType: 'image/webp', data: 'UklGRg==' },
  ]);
  assert.equal(valid.ok, true);
  if (valid.ok) assert.equal(valid.images.length, 3);

  assert.equal(validatePhotoPayloads([]).ok, false);
  assert.equal(
    validatePhotoPayloads([
      { mimeType: 'image/jpeg', data: 'aGVsbG8=' },
      { mimeType: 'image/jpeg', data: 'aGVsbG8=' },
      { mimeType: 'image/jpeg', data: 'aGVsbG8=' },
      { mimeType: 'image/jpeg', data: 'aGVsbG8=' },
      { mimeType: 'image/jpeg', data: 'aGVsbG8=' },
    ]).ok,
    false
  );
  assert.equal(
    validatePhotoPayloads([{ mimeType: 'image/svg+xml', data: 'PHN2Zz4=' }]).ok,
    false
  );
  assert.equal(
    validatePhotoPayloads([{ mimeType: 'image/jpeg', data: 'not-valid***base64' }]).ok,
    false
  );
});

test('imageUtils helpers rotate, clamp crop, parse data URLs, and estimate byte size accurately', () => {
  assert.equal(rotateNext(0), 90);
  assert.equal(rotateNext(90), 180);
  assert.equal(rotateNext(180), 270);
  assert.equal(rotateNext(270), 0);

  const clamped = clampCrop({ x: -0.5, y: 0.95, w: 2, h: 0.01 });
  assert.equal(clamped.x, 0);
  assert.ok(clamped.y <= 0.85);
  assert.ok(clamped.w <= 1);
  assert.ok(clamped.h >= 0.15 || clamped.y + clamped.h <= 1);
  assert.deepEqual(clampCrop(DEFAULT_CROP), DEFAULT_CROP);

  const parsed = stripDataUrlPrefix('data:image/jpeg;base64,aGVsbG8=');
  assert.deepEqual(parsed, { mimeType: 'image/jpeg', data: 'aGVsbG8=' });
  assert.equal(stripDataUrlPrefix('data:text/html;base64,PGgxPg=='), null);

  assert.equal(estimateDataUrlBytes('data:image/jpeg;base64,aGVsbG8='), 5);
  assert.equal(estimateDataUrlBytes('invalid'), 0);
  assert.equal(formatKB(500), '500 B');
  assert.equal(formatKB(2048), '2 KB');
});
