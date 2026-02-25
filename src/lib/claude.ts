import Anthropic from '@anthropic-ai/sdk';

let client: Anthropic | null = null;

export function getClient(): Anthropic {
  if (client) {
    return client;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    throw new Error(
      'ANTHROPIC_API_KEY 환경 변수가 설정되지 않았습니다. ' +
        '.env.local 파일에 ANTHROPIC_API_KEY=sk-ant-... 형식으로 추가해주세요.'
    );
  }

  client = new Anthropic({ apiKey });
  return client;
}
