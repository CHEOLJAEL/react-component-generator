import { useId, useState } from 'react';
import { MAX_PROMPT_LENGTH, validatePromptLength } from '../utils/promptLength';

interface PromptInputProps {
  onGenerate: (prompt: string) => void;
  isLoading: boolean;
  history?: string[];
}

const EXAMPLES = [
  { label: 'KPI 카드', prompt: 'SaaS 관리자용 KPI 카드 3개. 매출, 활성 사용자, 전환율을 비교 가능한 형태로 표시' },
  { label: '알림 설정', prompt: '설정 페이지의 알림 토글 패널. 이메일, 슬랙, 주간 리포트 옵션 포함' },
  { label: '검색 필터', prompt: '검색 필터 바. 상태, 담당자, 날짜 범위를 선택하고 결과 수를 보여주는 UI' },
  { label: '체크리스트', prompt: '온보딩 체크리스트. 5단계 진행률과 완료/대기 상태를 보여주는 카드' },
  { label: '요금제 비교', prompt: '요금제 비교 카드 3개. 추천 플랜을 강조하고 CTA 버튼 포함' },
  { label: '고객 상세', prompt: '테이블 행 상세보기 패널. 선택한 고객의 기본 정보와 최근 활동 표시' },
];

export function PromptInput({ onGenerate, isLoading, history = [] }: PromptInputProps) {
  const [prompt, setPrompt] = useState('');
  const lengthHintId = useId();
  const lengthErrorId = `${lengthHintId}-error`;
  const { length, isValid } = validatePromptLength(prompt);
  const trimmedPrompt = prompt.trim();
  const canGenerate = isValid && trimmedPrompt.length > 0 && !isLoading;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canGenerate) {
      onGenerate(trimmedPrompt);
    }
  };

  return (
    <>
      <h2 className="window-title" id="prompt-title">프롬프트 편집기</h2>
      <div className="prompt-body">
        <form onSubmit={handleSubmit} className="prompt-form">
          <div className="editor">
            <span className="editor-marker" aria-hidden="true">&gt;_</span>
            <textarea
              aria-label="만들고 싶은 컴포넌트"
              aria-invalid={!isValid}
              aria-describedby={isValid ? lengthHintId : lengthErrorId}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="예: 고객 목록 테이블 위에 들어갈 검색 필터 바를 만들어줘. 상태, 담당자, 날짜 범위 필터가 필요해."
              className="prompt-textarea"
              rows={3}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  handleSubmit(e);
                }
              }}
            />
          </div>
          {!isValid && (
            <p className="prompt-length-error" id={lengthErrorId} role="alert">
              프롬프트를 {MAX_PROMPT_LENGTH}자 이하로 줄여주세요.
            </p>
          )}
          <div className="prompt-actions">
            <div className="prompt-metadata">
              <kbd className="shortcut" aria-label="Control 또는 Command와 Enter">Ctrl / ⌘ + Enter</kbd>
              <span className="prompt-length" id={lengthHintId}>{length} / {MAX_PROMPT_LENGTH}</span>
            </div>
            <button
              type="submit"
              className="retro-button btn-generate"
              disabled={!canGenerate}
            >
              {isLoading ? '생성 중...' : '컴포넌트 생성'}
            </button>
          </div>
        </form>
        <div className="prompt-examples">
          <span className="examples-label">예시 프롬프트</span>
          {EXAMPLES.map(({ label, prompt }) => (
            <button
              key={label}
              className="retro-button example-chip"
              onClick={() => setPrompt(prompt)}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
        {history.length > 0 && (
          <details className="prompt-history">
            <summary>프롬프트 히스토리</summary>
            <ul>
              {history.map((entry) => (
                <li key={entry}>
                  <button type="button" className="retro-button" onClick={() => setPrompt(entry)}>
                    {entry}
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </>
  );
}
