import { describe, expect, it } from 'vitest';
import { isObject, isFiniteNumber } from './common.guards';

describe('isObject', () => {
  it.each([{}, { name: 'Berlin' }, { temperature: 20 }])('accepts an object: %j', (value) => {
    expect(isObject(value)).toBe(true);
  });

  it.each([null, undefined, [], [1, 2], 'text', 123, true])(
    'rejects a non-object value: %j',
    (value) => {
      expect(isObject(value)).toBe(false);
    },
  );
});

describe('isFiniteNumber', () => {
  it.each([0, 10, -10, 25.5])('accepts a finite number: %s', (value) => {
    expect(isFiniteNumber(value)).toBe(true);
  });

  it.each([NaN, Infinity, -Infinity, '123', null, undefined, {}, []])(
    'rejects an invalid number: %s',
    (value) => {
      expect(isFiniteNumber(value)).toBe(false);
    },
  );
});
