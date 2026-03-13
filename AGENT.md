# PRD: JSON Comparator Web Service

## 개요

두 개의 JSON 데이터를 실시간으로 비교하여 차이점을 시각적으로 보여주는 웹 서비스.
Next.js 기반으로 구축하며, 1단계 이상의 깊은 중첩 구조도 정확히 비교한다.

---

## 목표

- JSON 입력 즉시(실시간) 비교 결과 표시
- 3단계 이상 중첩 JSON 구조 지원
- Single quote(`'`) 사용 JSON도 허용 (자동 파싱)
- 완전히 잘못된 JSON 포맷 → Validation 오류 명시
- 다크/라이트 모드 토글 지원
- URL 공유 기능 (비교 상태를 URL 파라미터로 인코딩)

---

## 사용자 스토리

1. 사용자가 좌측 에디터에 JSON A를 붙여넣는다
2. 우측 에디터에 JSON B를 붙여넣는다
3. 입력 즉시 아래(또는 우측)에 side-by-side diff가 표시된다
4. 잘못된 JSON이면 에디터 하단에 validation 오류 메시지가 표시된다
5. "URL 공유" 버튼 클릭 시 현재 비교 상태를 URL에 인코딩하여 클립보드 복사
6. URL로 접근 시 해당 JSON들이 자동 복원되어 비교 결과 즉시 표시

---

## 기능 상세 스펙

### 1. JSON 입력 에디터 (좌/우 각 1개)

- `<textarea>` 기반 코드 에디터 (Monaco Editor 또는 CodeMirror 고려)
- 실시간 입력마다 파싱 시도 (debounce 300ms)
- Single quote JSON 자동 변환:
  - `'key'` → `"key"`, `'value'` → `"value"`
  - 변환 후 표준 JSON 파싱
- Prettify 버튼: 유효한 JSON이면 2-space indent로 포맷팅
- Validation 상태 표시:
  - ✅ Valid JSON
  - ⚠️ Single quote detected, auto-converted
  - ❌ Invalid JSON: [오류 메시지]

### 2. 실시간 비교 엔진

- 두 JSON이 모두 Valid일 때만 비교 실행
- 비교 알고리즘: 재귀적 deep diff
  - `added`: B에만 있는 key (초록색 배경 `#22c55e` 계열)
  - `removed`: A에만 있는 key (빨간색 배경 `#ef4444` 계열)
  - `modified`: 같은 key지만 value가 다름 (노란색 배경 `#eab308` 계열)
  - `unchanged`: 동일 (기본 색상)
- 배열 비교: 인덱스 기반 비교
- 중첩 객체: 재귀적으로 내려가며 비교 (depth 제한 없음)

### 3. Side-by-side Diff 뷰

- 좌(A)우(B) 병렬 표시
- 각 line에 상태 배지(added/removed/modified) 표시
- 변경된 라인은 색상 하이라이트
- 중첩 구조는 들여쓰기로 depth 표현
- 변경 없으면 "No differences found" 메시지 표시

### 4. 요약 패널

- diff 뷰 상단에 요약 표시:
  - `🟢 Added: N keys`
  - `🔴 Removed: N keys`
  - `🟡 Modified: N keys`
  - `✅ Unchanged: N keys`

### 5. URL 공유

- "Share" 버튼 클릭 시:
  - JSON A, B를 Base64 인코딩 → URL query param으로 저장
  - `?a=BASE64_A&b=BASE64_B` 형태
  - URL을 클립보드에 복사 + 토스트 알림
- URL 접근 시 자동 복원 및 비교 실행

### 6. 다크/라이트 모드

- 헤더에 토글 버튼
- `next-themes` 사용
- 기본값: 시스템 설정 따름

### 7. Prettify 기능

- 각 에디터마다 "Prettify" 버튼 제공
- 유효한 JSON이면 2-space indent로 포맷팅하여 에디터에 반영

---

## 기술 스택

| 항목 | 선택 |
|---|---|
| 프레임워크 | Next.js 14 (App Router) |
| 언어 | TypeScript |
| 스타일링 | Tailwind CSS |
| 코드 에디터 | Monaco Editor (`@monaco-editor/react`) |
| 테마 관리 | `next-themes` |
| 상태 관리 | React useState (클라이언트 컴포넌트) |
| 패키지 관리 | npm |

---

## 파일/디렉터리 구조 (계획)

```
json-compare/
├── app/
│   ├── layout.tsx          # 루트 레이아웃 (ThemeProvider 포함)
│   ├── page.tsx            # 메인 페이지
│   └── globals.css
├── components/
│   ├── JsonEditor.tsx      # 에디터 컴포넌트 (Monaco 래퍼)
│   ├── DiffViewer.tsx      # Side-by-side diff 뷰
│   ├── SummaryPanel.tsx    # 차이점 요약 패널
│   ├── ThemeToggle.tsx     # 다크/라이트 토글 버튼
│   └── ShareButton.tsx     # URL 공유 버튼
├── lib/
│   ├── jsonParser.ts       # single quote 처리 + JSON 파싱
│   ├── deepDiff.ts         # 재귀 deep diff 알고리즘
│   └── urlCodec.ts         # Base64 URL 인코딩/디코딩
├── types/
│   └── diff.ts             # DiffResult 타입 정의
└── package.json
```

---

## UI/UX 설계

```
┌─────────────────────────────────────────────────┐
│  🔀 JSON Comparator          [🌙 Dark] [Share]  │
├──────────────────┬──────────────────────────────┤
│  JSON A          │  JSON B                      │
│ ┌──────────────┐ │ ┌──────────────────────────┐ │
│ │ Monaco Editor│ │ │ Monaco Editor            │ │
│ │              │ │ │                          │ │
│ └──────────────┘ │ └──────────────────────────┘ │
│ ✅ Valid  [Fmt]  │ ❌ Invalid: Unexpected token  │
├──────────────────┴──────────────────────────────┤
│  🟢 Added: 2  🔴 Removed: 1  🟡 Modified: 3    │
├─────────────────────────────────────────────────┤
│  DIFF RESULT (Side-by-side)                     │
│  A                         B                    │
│  {                         {                    │
│    "name": "Alice"  🟡       "name": "Bob"      │
│    "age": 30        ✅       "age": 30           │
│  🔴 "city": "Seoul"        🟢 "email": "b@b.com"│
│  }                         }                    │
└─────────────────────────────────────────────────┘
```

---

## 제약 사항 / 결정 사항

- JSON 크기 제한: 클라이언트 사이드만 처리 (서버 전송 없음) → 크기 제한 없음
- 배열 비교: 인덱스 기반 (순서 무시 옵션 없음, 기본 비교만)
- URL 공유: `localStorage` 미사용, URL 파라미터만 사용
- SSR: 에디터는 `dynamic import` + `ssr: false` 처리 (Monaco 특성상)
- 대소문자: 구분함 (별도 옵션 없음)

---

## Changelog

| 날짜 | 변경 내용 |
|---|---|
| 2026-03-13 | 최초 PRD 작성 (인터뷰 기반 스펙 확정) |
