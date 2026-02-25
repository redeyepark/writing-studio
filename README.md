# 글쓰기 스튜디오 (Writing Studio)

AI 기반 한국어 글쓰기 워크플로우 및 문체 분석 웹 서비스

## 주요 기능

- **글쓰기 워크플로우** - 목적 정의부터 최종 출력까지 5단계 체계적 글쓰기
- **문체 분석** - 종결어미, 문장 길이, 톤, 어휘 수준 4차원 AI 분석
- **스타일 관리** - 분석 결과 저장, 조회, 다운로드
- **스타일 적용** - 저장된 스타일을 선택하여 텍스트에 적용
- **Mock API 모드** - API 키 없이 테스트 가능

## 기술 스택

| 분류 | 기술 |
|------|------|
| 프레임워크 | Next.js 16 (App Router) |
| 언어 | TypeScript 5 |
| 스타일링 | Tailwind CSS 4 |
| UI | React 19 |
| 차트 | 커스텀 SVG 컴포넌트 |
| 검증 | Zod (스키마 기반 validation) |
| 아이콘 | lucide-react |
| AI | Anthropic Claude API (@anthropic-ai/sdk) |

## 시작하기

### 설치

```bash
npm install
```

### 환경변수 설정

`.env.local.example` 파일을 `.env.local`로 복사한 후 API 키를 설정합니다.

```bash
cp .env.local.example .env.local
```

API 키 없이 테스트하려면 `MOCK_API=true`로 설정합니다.

### 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 엽니다.

## 환경변수

| 변수명 | 설명 | 필수 |
|--------|------|------|
| `ANTHROPIC_API_KEY` | Anthropic API 키 | `MOCK_API=false`일 때 필수 |
| `MOCK_API` | Mock 모드 활성화 (`true`/`false`) | 선택 |

## 프로젝트 구조

```
writing-studio/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # 루트 레이아웃
│   │   ├── page.tsx            # 랜딩 페이지
│   │   ├── write/              # 글쓰기 워크플로우 (Context + useState)
│   │   ├── analyze/            # 문체 분석
│   │   ├── styles/             # 스타일 관리
│   │   ├── apply-style/        # 스타일 적용
│   │   │   ├── page.tsx        # 오케스트레이터
│   │   │   └── components/     # StyleSelector, TextEditor, ResultPreview
│   │   └── api/                # API 라우트 (createApiHandler 패턴)
│   ├── lib/
│   │   ├── streaming/          # SSE 유틸리티 (useServerSentEvents, parseSSEResponse)
│   │   ├── api/                # API handler factory (createApiHandler)
│   │   └── validation/         # Zod 스키마 기반 중앙화 검증
│   └── types/                  # TypeScript 타입
├── .env.local                  # 환경변수
└── package.json
```

## 페이지별 기능 설명

### 글쓰기 워크플로우 (`/write`)

5단계로 구성된 체계적 글쓰기 프로세스입니다.

1. **목적 정의** - 글의 목적, 독자, 채널, 콘텐츠 유형을 설정합니다.
2. **구조 설계** - 아웃라인을 편집하고 글의 뼈대를 잡습니다.
3. **초안 작성** - AI가 스트리밍 방식으로 초안을 생성합니다.
4. **퇴고** - 독자, 전문가, 편집자 3관점 리뷰 체크리스트로 글을 다듬습니다.
5. **최종 출력** - Markdown/HTML 다운로드 또는 클립보드 복사로 결과를 내보냅니다.

### 문체 분석 (`/analyze`)

텍스트를 입력하거나 파일(`.md`, `.txt`)을 업로드하면 4가지 차원으로 문체를 분석합니다.

- **종결어미 패턴** - 도넛 차트로 어미 사용 분포를 시각화합니다.
- **문장 길이 분포** - 히스토그램으로 문장 길이 패턴을 보여줍니다.
- **톤 분류** - 태그 기반으로 글의 전체적인 톤을 분류합니다.
- **어휘 수준** - 게이지로 어휘의 난이도를 측정합니다.

### 스타일 관리 (`/styles`)

문체 분석 결과를 localStorage에 영구 저장하고 관리합니다.

- 저장된 분석 결과 목록 조회
- 상세 보기 및 삭제
- Markdown 파일로 다운로드

### 스타일 적용 (`/apply-style`)

저장된 스타일을 선택하여 텍스트에 적용합니다. 3개의 독립 컴포넌트로 구성됩니다.

- **StyleSelector** - 저장된 스타일 목록에서 적용할 스타일 선택
- **TextEditor** - 원본 텍스트 입력 및 편집
- **ResultPreview** - 스타일 적용 결과 미리보기

## 아키텍처 특징

### SSE Streaming 통합

모든 API 라우트에서 단일 `useServerSentEvents` hook과 `parseSSEResponse` 유틸리티를 사용합니다.
`createApiHandler` factory로 streaming, validation, error handling 로직을 자동 상속합니다.

### Zod 스키마 기반 검증

4개 API 라우트의 요청/응답 검증을 중앙화된 Zod 스키마로 관리합니다.

### Context + useState 상태 관리

글쓰기 워크플로우의 상태 관리를 Context + useState 패턴으로 구현하여 코드 복잡도를 줄였습니다.
