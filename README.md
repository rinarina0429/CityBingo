# City Bingo

Figma의 City Bingo 디자인을 Expo SDK 58 / React Native / TypeScript로 구현한 여행 빙고 앱입니다. 강의에서 사용한 함수형 컴포넌트, `useState`, `useEffect`, `StyleSheet`, `TouchableOpacity`, `FlatList`, Expo Router, `fetch`, `expo-image-picker`를 중심으로 구성했습니다.

## 실행

```bash
npm ci
npx expo start
```

SDK 58을 지원하는 Expo Go에서 QR 코드를 스캔합니다. 웹은 `npm run web`으로 실행합니다. 서버와 휴대전화는 같은 네트워크에 연결합니다. 새 네이티브 빌드를 만들 때 사진 선택 설정과 앱 아이콘이 적용됩니다.

## 구현된 흐름

- 도시 탐색: 서울·슈투트가르트·파리, 검색, 진행 상황.
- 실제 탭 내비게이션: 도시 탐색과 여행 여권은 각각 독립된 Stack을 가진 탭입니다. 탭 전환은 화면을 push하지 않으며 각 탭의 화면·검색·필터를 유지합니다.
- 도시 빙고: 3×3 미션, 가로·세로·대각선 집계, 완료 사진, 도시 기준 날씨.
- 미션: 사진 1장 선택·교체, 선택 기록 100자, 저장 중 중복 요청 방지.
- 여행 여권: 전체 통계, 도시 필터, 최근 2개·전체 기록, 기억 상세·수정.
- 새 도시: Gemini 생성 → 9개 미션 검증 → 미리보기 → 추가 확정. 생성 실패 시 입력과 기존 기록 유지.
- 데이터 검증: 도시·미션의 필수 항목과 미션 9개, 저장 데이터의 기본 형식만 확인합니다. 같은 도시의 재추가는 ID·이름으로 확인하며, 중복 ID 전체 검사·날짜 형식·좌표 범위·세부 문자열 길이 검사는 생략합니다.
- 재실행 복원: AsyncStorage에 JSON 저장. 휴대폰 사진은 문서 폴더에 보관하고, 웹 사진은 문자열(data URL)로 변환해 기록과 함께 저장합니다.

웹 사진용 IndexedDB는 사용하지 않습니다. 웹은 브라우저 저장 용량이 작아 큰 사진이나 여러 사진을 저장하면 용량 부족 안내가 표시될 수 있습니다. 이전 IndexedDB 방식으로 저장한 웹 사진은 기록 수정에서 다시 첨부해야 합니다. 기존 브라우저 DB를 자동 삭제하지는 않습니다.

완료 기록은 빈 상태로 시작합니다. Figma에 보이는 완료 수와 사진은 디자인 예시이므로 실제 사용자 기록으로 넣지 않았습니다. 계정·클라우드 동기화는 없으며 데이터는 해당 기기/브라우저에 저장됩니다. 앱 삭제나 브라우저 데이터 삭제 시 기록도 삭제됩니다.

## Gemini 연결

프로젝트 루트에 `.env.local`을 만들고 `.env.example`의 값을 채웁니다.

```dotenv
GEMINI_API_KEY=본인의_API_키
GEMINI_MODEL=gemini-3.5-flash-lite
```

서버를 재시작하면 새로운 도시 생성이 동작합니다. 키는 `src/app/api/generate-city+api.ts`와 서버 코드에서만 사용하며 `EXPO_PUBLIC_` 환경 변수나 클라이언트 코드에 넣지 않습니다. 강의 PDF에 있는 예제 키는 사용하지 않습니다. 키가 없으면 준비된 도시와 기록 기능은 사용할 수 있고, AI 생성 시 준비 중 안내가 표시됩니다.

개발 중 `fetch('/api/generate-city')`는 Expo 개발 서버로 연결됩니다. 배포 앱에서는 이 API를 호스팅한 뒤 Expo Router 플러그인의 `origin`을 그 주소로 설정해야 합니다. 앱 서버 자체의 요청 횟수 제한은 없습니다. Gemini API에서 반환하는 사용 한도 오류는 화면에 안내합니다.

날씨는 별도 키 없이 Open-Meteo를 사용합니다. 날씨를 불러오지 못해도 빙고와 사진 저장은 계속 사용할 수 있습니다. 서버 예시와 현재 API는 [Expo API Routes](https://docs.expo.dev/router/web/api-routes/), [Gemini generateContent](https://aistudio.google.com/api-reference/generate-content/generate-content), [Open-Meteo](https://open-meteo.com/en/docs)를 기준으로 맞췄습니다.

## 강의와 코드 연결

| 참고 강의      | 적용한 내용                                            | 주요 파일                                                         |
| -------------- | ------------------------------------------------------ | ----------------------------------------------------------------- |
| 02·04·04a·06   | `View`, `Text`, Flex, `StyleSheet`, state              | `src/theme.ts`, `src/components/ui.tsx`                           |
| 05·05a         | 화면별 파일, Router, Stack, Tabs                       | `src/app/_layout.tsx`, `src/app/(tabs)/`                          |
| 08·09·11·12    | JSX, props, children, 재사용 컴포넌트, 조건부 렌더링   | `src/components/TravelCards.tsx`, `src/components/ui.tsx`         |
| 10·13          | 객체 배열, JSON 저장·복원, 검색 `filter`               | `src/data/cities.ts`, `src/context/TravelContext.tsx`             |
| 14·Gemini 보충 | `fetch`, POST, `JSON.stringify`, JSON 응답             | `src/components/Weather.tsx`, `src/server/generate-city.ts`       |
| 16             | `FlatList`, `data`, `renderItem`, 고유 ID              | `src/screens/ExploreScreen.tsx`, `src/screens/PassportScreen.tsx` |
| 17             | `launchImageLibraryAsync`, `canceled`, `assets[0].uri` | `src/app/missions/[missionId].tsx`                                |

화면 간 공유 데이터에는 React Context를 추가했습니다. 강의의 배열 직접 변경·강제 새로고침 대신 새 배열을 `setState`에 넣습니다. SDK 58에서 사진 전용 시스템 선택기는 전체 사진첩 권한을 미리 요청할 필요가 없어 사진 버튼을 누를 때 선택기를 엽니다. 저장 안정성을 위해 임시 사진 URI를 그대로 저장하지 않고 영구 사진 저장소로 복사합니다. 일정·지도·센서 화면은 Figma 범위에 없어 추가하지 않았습니다.

## 검증

```bash
npm run typecheck
npm run lint
npx expo export --platform all
```

브라우저에서 탭 5회 왕복·각 탭의 상세 화면 유지·한 번의 뒤로가기 복귀, 390px·320px 화면, 검색, 사진 필수 조건, 실제 파일 선택, 완료 저장, 여권, 수정, 새로고침 후 사진/기록 복원, AI 키 미설정 오류, 모의 AI 응답의 미리보기·추가를 확인했습니다. iOS/Android는 번들 생성으로 검증하며, 실제 기기 사진 선택·권한·키보드·네이티브 스플래시는 기기에서 확인해야 합니다. 실제 Gemini 응답은 본인 키를 연결한 뒤 확인해야 합니다.

`docs/functional-spec.md`는 기존 디자인 분석 문서입니다. 구현은 서버 동기화 대신 기기 로컬 저장을 선택했습니다. Figma 원본 자산은 `assets/figma/`, 토큰은 `src/theme.ts`에 있습니다. 별도 생성된 아이콘/스플래시 PNG는 원본 SVG 로고를 렌더링한 파일입니다.
