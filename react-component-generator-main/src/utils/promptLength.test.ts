import { describe, expect, it } from 'vitest';
import { validatePromptLength } from './promptLength';

describe('validatePromptLength', () => {
  it.each([
    { prompt: '가'.repeat(499), length: 499, isValid: true },
    { prompt: '가'.repeat(500), length: 500, isValid: true },
    { prompt: '가'.repeat(501), length: 501, isValid: false },
    { prompt: '가'.repeat(499) + '🎨', length: 500, isValid: true },
    { prompt: '가'.repeat(500) + ' ', length: 501, isValid: false },
  ])('입력 길이 $length자의 유효 여부를 $isValid(으)로 반환한다', ({ prompt, length, isValid }) => {
    expect(validatePromptLength(prompt)).toEqual({ length, isValid });
  });
});
