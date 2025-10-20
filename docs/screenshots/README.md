# 스크린샷 가이드

> 이 보일러플레이트의 주요 기능을 보여주는 스크린샷 목록입니다.

## 📋 필수 스크린샷 목록

### 1. 인증 & 프로필
- [ ] `01-login.png` - 로그인 페이지 (Google 버튼 포함)
- [ ] `02-signup.png` - 회원가입 페이지
- [ ] `03-reset-password.png` - 비밀번호 재설정 페이지
- [ ] `04-settings.png` - 프로필 설정 페이지 (아바타 업로드)

### 2. 대시보드
- [ ] `05-dashboard.png` - 대시보드 메인 (통계 카드)
- [ ] `06-posts-list.png` - 게시물 목록 (필터링, 탭)
- [ ] `07-posts-list-mobile.png` - 게시물 목록 모바일 뷰

### 3. Tiptap 에디터
- [ ] `08-editor-new.png` - 게시물 생성 페이지 (에디터 툴바)
- [ ] `09-editor-writing.png` - 에디터 작성 중 (텍스트 서식)
- [ ] `10-editor-image.png` - 이미지 업로드 상태
- [ ] `11-editor-mobile.png` - 에디터 모바일 뷰

### 4. 게시물 상세
- [ ] `12-post-detail.png` - 게시물 상세 페이지 (작성자 정보)
- [ ] `13-post-detail-mobile.png` - 상세 페이지 모바일 뷰
- [ ] `14-post-edit.png` - 게시물 수정 페이지

### 5. 라이트모드 & UI
- [ ] `15-light-mode.png` - 라이트모드 상태
- [ ] `16-mobile-menu.png` - 모바일 햄버거 메뉴

---

## 🎨 스크린샷 촬영 가이드

### 해상도
- **데스크톱**: 1920x1080 (Full HD)
- **모바일**: 375x667 (iPhone SE)

### 브라우저
- Chrome DevTools 사용
- F12 → Ctrl+Shift+M (디바이스 툴바)

### 품질
1. **고품질 이미지**
   - PNG 포맷 (손실 없음)
   - 전체 화면 캡처

2. **UI 상태**
   - 로딩 중이 아닌 완성된 상태
   - 더미 데이터 표시 (실제 콘텐츠처럼)
   - 커서 숨김

3. **라이트/다크 모드**
   - 주요 화면은 양쪽 모두 촬영
   - 파일명에 `-dark` 추가

### 촬영 도구
- **Windows**: Win + Shift + S
- **macOS**: Cmd + Shift + 4
- **Chrome 확장**: Full Page Screen Capture

---

## 📁 파일 명명 규칙

```
{번호}-{기능}-{상태}.png

예시:
- 08-editor-new.png          (에디터 생성 페이지)
- 09-editor-writing.png       (작성 중)
- 15-dark-mode.png            (다크모드)
- 07-posts-list-mobile.png    (모바일)
```

---

## 🎯 사용 위치

### README.md
```markdown
## 🎨 스크린샷

### 대시보드
![Dashboard](./docs/screenshots/05-dashboard.png)

### Tiptap 에디터
![Editor](./docs/screenshots/08-editor-new.png)
```

### 판매 페이지
- 히어로 섹션: 대시보드 메인
- 기능 소개: 각 기능별 스크린샷
- 모바일 반응형: 모바일 뷰

---

## ✅ 완료 체크리스트

촬영 완료 후:
- [ ] 모든 파일이 `docs/screenshots/` 폴더에 저장됨
- [ ] 파일명이 규칙에 맞음
- [ ] PNG 포맷 확인
- [ ] 이미지 품질 확인
- [ ] README.md에 추가
