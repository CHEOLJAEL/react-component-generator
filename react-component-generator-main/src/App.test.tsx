import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    if (url === '/api/config') {
      return { json: async () => ({ envKeys: { anthropic: false, google: true } }) };
    }
    return { ok: false, json: async () => ({ error: '생성 실패' }) };
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('새로고침해도 선택한 Provider가 복원된다', async () => {
  const { unmount } = render(<App />);
  const provider = screen.getByLabelText('AI 서비스');
  fireEvent.change(provider, { target: { value: 'anthropic' } });
  expect(provider).toHaveValue('anthropic');
  await screen.findByText('API 키를 직접 입력하세요.');
  unmount();

  render(<App />);
  expect(screen.getByLabelText('AI 서비스')).toHaveValue('anthropic');
});

it('새로고침해도 입력한 API 키가 복원된다', () => {
  const { unmount } = render(<App />);
  fireEvent.change(screen.getByLabelText('API 키'), { target: { value: 'test-api-key' } });
  unmount();

  render(<App />);
  expect(screen.getByLabelText('API 키')).toHaveValue('test-api-key');
});

it('새로고침 후 제출한 프롬프트를 히스토리에서 다시 불러올 수 있다', async () => {
  const { unmount } = render(<App />);
  await screen.findByText('서버 API 키 사용 가능');
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '프로필 카드' } });
  fireEvent.click(screen.getByRole('button', { name: '컴포넌트 생성' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('생성 실패');
  unmount();

  render(<App />);
  await screen.findByText('서버 API 키 사용 가능');
  fireEvent.click(screen.getByText('프롬프트 히스토리'));
  fireEvent.click(screen.getByRole('button', { name: '프로필 카드' }));
  expect(screen.getByRole('textbox')).toHaveValue('프로필 카드');
});
