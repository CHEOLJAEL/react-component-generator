export const MAX_PROMPT_LENGTH = 500;

export function validatePromptLength(prompt: string) {
  const length = Array.from(prompt).length;
  return { length, isValid: length <= MAX_PROMPT_LENGTH };
}
