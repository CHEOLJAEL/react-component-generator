import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useComponentGenerator } from './useComponentGenerator';

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ code: 'render(<div>프로필</div>)' }),
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('새로고침해도 생성된 컴포넌트 목록이 복원된다', async () => {
  const { result, unmount } = renderHook(useComponentGenerator);
  await act(() => result.current.generate('프로필 카드', undefined, 'google'));
  const components = result.current.components;
  expect(components).toHaveLength(1);
  unmount();

  const restored = renderHook(useComponentGenerator);
  expect(restored.result.current.components).toEqual(components);
});
