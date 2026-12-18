# GitHub Actions CI 필수 테스트 케이스 명세서

이 문서는 **동네 물품 대여 서비스(neighbor-rental)** 의 GitHub Actions CI 파이프라인에서 실행할 **핵심 기능(P0) E2E 테스트 명세서**입니다.

- **제거 기준**: 디자인/레이아웃/반응형(뷰포트 넘침, 그리드 열 수, 대체 일러스트 등), 중요도가 낮은 P1 항목, 외부 DB 상태에 의존하는 비결정적 테스트
- **유지/추가 기준**: 서비스 핵심 기능(목록·검색·상세·요금 계산·희망 목록·인증·물품 등록)과 API 오류 복구, 빌드/린트 정적 검증

---

## 1. CI 실행 전제 조건

- **정적 검증 게이트**: `npm run lint` (`oxlint`), `npm run build` (`tsc -b && vite build`)
- **E2E 테스트**: Playwright Chromium 헤드리스 실행 (`npm run test:e2e`)
- **외부 의존성 격리**:
  - Playwright webServer에 더미 `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` 주입
  - GitHub Actions 빌드는 저장소 Variables의 실제 `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`를 사용하고, Playwright 테스트는 계속 더미 값으로 실행
  - Supabase REST(`/rest/v1/**`), Auth(`/auth/v1/**`), Storage(`/storage/v1/**`) 요청은 모두 Playwright `page.route()`로 모킹하여 실제 Supabase 네트워크/DB 상태와 무관하게 재현 가능하게 실행
- GitHub Actions에서는 P0 테스트만 실행하도록 `npm run test:e2e:ci`를 사용합니다. 전체 Playwright 스위트는 `npm run test:e2e`로 실행합니다.

---

## 2. 핵심 기능 테스트 케이스 (P0)

### 2.1 물품 목록·검색·필터 (`tests/ci-list.spec.js`)
| TC ID | 테스트 항목 | 검증 내용 (기대 결과) |
| --- | --- | --- |
| CI-LIST-01 | 물품 목록 로드 및 표시 | 모킹된 `rental_items` 데이터가 최신순(`created_at.desc`)으로 카드 목록에 렌더링됨 |
| CI-LIST-02 | 빈 목록 처리 | API가 빈 배열(`[]`)을 반환하면 빈 목록 안내 문구가 표시됨 |
| CI-LIST-03 | 물품명 검색 | 키워드 입력 후 검색 시 일치하는 물품만 표시됨 |
| CI-LIST-04 | 검색 결과 없음 처리 | 일치하는 물품이 없는 키워드 검색 시 결과 없음 안내가 표시됨 |
| CI-LIST-05 | 카테고리 필터 및 검색 AND 조합 | 카테고리 선택 및 검색어 동시 적용 시 두 조건을 모두 만족하는 물품만 표시됨 |
| CI-LIST-06 | 카드 클릭 상세 이동 | 물품 카드 클릭 시 `/items/:itemid` 상세 페이지로 이동함 |

### 2.2 물품 상세·대여 요금 계산 (`tests/ci-detail.spec.js`)
| TC ID | 테스트 항목 | 검증 내용 (기대 결과) |
| --- | --- | --- |
| CI-DETAIL-01 | 없는 물품 접근 처리 | 존재하지 않는 ID 조회 시 `ITEM_NOT_FOUND` 코드와 목록 복귀 버튼이 표시됨 |
| CI-DETAIL-02 | 정상 대여 기간 요금 계산 및 갱신 | 3일 선택 시 `일일 요금 × 3`, 5일로 변경 시 `일일 요금 × 5`로 예상 요금이 즉시 갱신됨 |
| CI-DETAIL-03 | 최대 기간(30일) 경계값 계산 | 30일 선택 시 `일일 요금 × 30`이 정상 계산됨 |
| CI-DETAIL-04 | 유효하지 않은 기간 거부 | 빈 반납일(0일) 또는 31일 이상 입력 시 `INVALID_RENTAL_DAYS` 오류 표시 및 예상 금액 숨김 |

### 2.3 희망 목록 (`tests/ci-wishlist.spec.js`)
| TC ID | 테스트 항목 | 검증 내용 (기대 결과) |
| --- | --- | --- |
| CI-WISH-01 | 희망 목록 추가 및 조회 | 상세에서 추가 시 `localStorage(gakkai_wishlist)`에 저장되고 `/wishlist`에 표시됨 |
| CI-WISH-02 | 중복 추가 방지 | 동일 물품을 중복 추가해도 `localStorage`와 화면에 1건만 유지됨 |
| CI-WISH-03 | 희망 목록 제거 및 즉시 갱신 | 제거 버튼 클릭 시 카드, 저장 개수, `localStorage`가 즉시 갱신됨 |
| CI-WISH-04 | 새로고침 후 상태 복원 | 페이지 새로고침 후에도 `localStorage`의 희망 목록이 그대로 복원됨 |

### 2.4 인증 (`tests/auth.spec.js`)
| TC ID | 테스트 항목 | 검증 내용 (기대 결과) |
| --- | --- | --- |
| CI-AUTH-01 | 회원가입 클라이언트 유효성 검증 | 잘못된 이메일, 6자 미만 비밀번호, 비밀번호 불일치 시 서버 요청 전 오류 메시지 표시 |
| CI-AUTH-02 | 로그인 실패 오류 처리 | 400 `invalid_credentials` 응답 시 한국어 오류 알림(`이메일 또는 비밀번호를 확인해 주세요.`) 표시 |
| CI-AUTH-03 | 회원가입 성공 처리 | 200 응답 시 이메일 인증 안내 메시지(`role="status"`) 표시 |
| CI-AUTH-04 | 로그인 세션 유지 및 로그아웃 | 로그인 성공 후 새로고침 시 세션 유지, 로그아웃 클릭 시 비로그인 상태로 전환됨 |

### 2.5 물품 등록 (`tests/register-item.spec.js`)
| TC ID | 테스트 항목 | 검증 내용 (기대 결과) |
| --- | --- | --- |
| CI-REG-01 | 비로그인 접근 차단 | 비로그인 상태로 `/register` 접근 시 로그인 필요 안내 및 `/auth` 이동 링크 표시 |
| CI-REG-02 | 물품 등록 필수값 유효성 검증 *(추가)* | 로그인 상태에서 필수 입력값(물품명, 일일 요금 등) 누락 시 제출 차단 및 오류 안내 |
| CI-REG-03 | 물품 등록 제출 성공 *(추가)* | 로그인 상태에서 유효한 값 입력 후 제출 시 Supabase INSERT 요청이 호출되고 정상 처리됨 |

### 2.6 API 오류 복구 (`tests/ci-resilience.spec.js`)
| TC ID | 테스트 항목 | 검증 내용 (기대 결과) |
| --- | --- | --- |
| CI-ERR-01 | 홈 목록 로드 실패 후 재시도 *(추가)* | 목록 API 500 오류 시 에러 표시 → `다시 시도` 클릭 시 200 응답으로 목록 정상 복구 |
| CI-ERR-02 | 상세 조회 실패 후 재시도 | 상세 API 500 오류 시 에러 표시 → `다시 시도` 클릭 시 200 응답으로 상세 정보 정상 복구 |

---

## 3. 제거한 항목 요약 (CI 제외)

- **디자인/레이아웃 관련**: 375px 모바일 가로 넘침(`TC-COMMON-002`), 1440px 그리드 열 수(`TC-COMMON-003`), 이미지 실패 대체 일러스트(`TC-LIST-009`), 단순 UI 요소 나열 검증(`TC-UI-001~003`)
- **중요도 낮음(P1) / 중복**: 공통 메뉴 단순 이동(`TC-COMMON-001`), 검색 초기화(`TC-LIST-008`), 404 페이지 단순 문구 확인
- **구버전 정적 JSON / 미구현 결함**: 샘플 3개 고정 검증(`TC-LIST-001`), 대문자 ID(`TC-DETAIL-001`), 저장소 차단 메모리 fallback(`TC-WISH-006`), 손상 JSON 재기록(`TC-WISH-012`)
