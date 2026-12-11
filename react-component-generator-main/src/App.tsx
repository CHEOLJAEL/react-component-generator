import { useState, useEffect } from 'react';
import { PromptInput } from './components/PromptInput';
import { ComponentCard } from './components/ComponentCard';
import { useComponentGenerator } from './hooks/useComponentGenerator';
import { useLocalStorageState } from './hooks/useLocalStorageState';
import type { Provider } from './types';
import './App.css';

const PROVIDER_CONFIG = {
  anthropic: { label: 'Claude', placeholder: 'Claude API 키 입력' },
  google: { label: 'Gemini', placeholder: 'Gemini API 키 입력' },
} as const;

function App() {
  const [apiKey, setApiKey] = useLocalStorageState('api-key', '', (value) =>
    typeof value === 'string' ? value : undefined,
  );
  const [showKey, setShowKey] = useState(false);
  const [provider, setProvider] = useLocalStorageState<Provider>('provider', 'google', (value) =>
    value === 'google' || value === 'anthropic' ? value : undefined,
  );
  const [promptHistory, setPromptHistory] = useLocalStorageState<string[]>('prompt-history', [], (value) =>
    Array.isArray(value) && value.every((entry) => typeof entry === 'string') ? value : undefined,
  );
  const [envKeys, setEnvKeys] = useState<Record<Provider, boolean>>({
    anthropic: false,
    google: false,
  });
  const { components, isLoading, error, generate, removeComponent, clearAll } =
    useComponentGenerator();

  useEffect(() => {
    fetch('/api/config')
      .then((res) => res.json())
      .then((data) => setEnvKeys(data.envKeys))
      .catch(() => {});
  }, []);

  const hasEnvKey = envKeys[provider];

  const handleGenerate = (prompt: string) => {
    if (!apiKey.trim() && !hasEnvKey) {
      alert(`${PROVIDER_CONFIG[provider].label} API 키를 입력하거나 .env에 설정해주세요.`);
      return;
    }
    setPromptHistory((previous) => [prompt, ...previous.filter((entry) => entry !== prompt)]);
    generate(prompt, apiKey || undefined, provider);
  };

  const handleProviderChange = (newProvider: Provider) => {
    setProvider(newProvider);
    setApiKey('');
  };

  return (
    <div className="app">
      <header className="app-header">
        <span className="brand-mark" aria-hidden="true">{'</>'}</span>
        <span className="brand-name">React Component Generator</span>
      </header>

      <main>
        <div className="intro">
          <h1>React 컴포넌트 생성기</h1>
          <p>만들고 싶은 UI를 설명하면, 바로 실행해 볼 수 있는 React 코드를 생성합니다.</p>
        </div>

        <div className="workspace">
          <section className="window composer-panel" aria-labelledby="prompt-title">
            <PromptInput onGenerate={handleGenerate} isLoading={isLoading} history={promptHistory} />
          </section>

          <aside className="window settings-panel" aria-labelledby="settings-title">
            <h2 className="window-title" id="settings-title">실행 설정</h2>
            <div className="settings-body">
              <div className="provider-select">
                <label htmlFor="provider">AI 서비스</label>
                <select
                  id="provider"
                  value={provider}
                  onChange={(e) => handleProviderChange(e.target.value as Provider)}
                >
                  {Object.entries(PROVIDER_CONFIG).map(([key, { label }]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="api-key-input">
                <label htmlFor="api-key">
                  API 키
                </label>
                <div className="api-key-field">
                  <input
                    id="api-key"
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder={
                      hasEnvKey
                        ? '키 변경 (선택)'
                        : PROVIDER_CONFIG[provider].placeholder
                    }
                  />
                  <button
                    className="retro-button btn-toggle-key"
                    onClick={() => setShowKey(!showKey)}
                    type="button"
                  >
                    {showKey ? '숨기기' : '보기'}
                  </button>
                </div>
                <p className={`key-status ${hasEnvKey ? 'key-status--ready' : ''}`} role="status">
                  {hasEnvKey ? '서버 API 키 사용 가능' : 'API 키를 직접 입력하세요.'}
                </p>
              </div>
            </div>
          </aside>
        </div>

        {error && (
          <div className="error-banner" role="alert">
            <p>{error}</p>
          </div>
        )}

        <section className="window results-section" aria-labelledby="results-title">
          <div className="results-header">
            <h2 className="window-title" id="results-title">생성 결과</h2>
            <span className="results-count">{components.length}개</span>
            {components.length > 0 && (
              <button className="retro-button btn-clear" onClick={clearAll}>
                전체 삭제
              </button>
            )}
          </div>

          {(isLoading || components.length === 0) && (
            <div className="output-bezel">
              <div className="output-screen" role="status">
                <span className="screen-cursor" aria-hidden="true" />
                <p>{isLoading ? '컴포넌트를 생성하고 있습니다.' : '미리보기 대기 중'}</p>
                {!isLoading && <span>프롬프트를 입력하고 컴포넌트 생성 버튼을 누르세요.</span>}
              </div>
            </div>
          )}

          {components.length > 0 && (
            <div className="results-grid">
              {components.map((component) => (
                <ComponentCard
                  key={component.id}
                  component={component}
                  onRemove={removeComponent}
                  onRegenerate={handleGenerate}
                  isLoading={isLoading}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
