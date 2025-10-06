# 소셜 로그인 설정 가이드

> 이 보일러플레이트는 Google과 Kakao 소셜 로그인 코드를 포함하고 있습니다.
> OAuth 앱 등록은 **구매자가 직접 진행**해야 하며, 각각 5-10분 소요됩니다.

---

## 왜 직접 설정해야 하나요?

OAuth Client ID/Secret은 개인 계정에 종속됩니다.
보안상의 이유로 제공자의 키를 공유할 수 없으며, 구매자가 직접 생성해야 합니다.

**포함된 내용:**
- ✅ 소셜 로그인 완전 구현 코드
- ✅ Google, Kakao 연동 로직
- ✅ 상세한 설정 가이드 (이 문서)

**구매자가 해야 할 일:**
- 📝 Google Cloud Console에서 OAuth 앱 등록 (5분)
- 📝 Kakao Developers에서 OAuth 앱 등록 (5분)
- 📝 Supabase Dashboard에서 Provider 활성화 (2분)

---

## 1. Google OAuth 설정

### Step 1: Google Cloud Console 설정

#### 1-1. 프로젝트 생성
1. https://console.cloud.google.com/ 접속
2. 상단 프로젝트 선택 → **새 프로젝트**
3. 프로젝트 이름 입력 (예: "my-saas-app")
4. **만들기** 클릭

#### 1-2. OAuth 동의 화면 설정
1. 좌측 메뉴 → **API 및 서비스** → **OAuth 동의 화면**
2. User Type: **외부(External)** 선택 → **만들기**
3. **앱 정보 입력**:
   - 앱 이름: `My SaaS App`
   - 사용자 지원 이메일: 본인 이메일
   - 개발자 연락처 정보: 본인 이메일
4. **저장 후 계속** 클릭

#### 1-3. 범위 설정
1. **범위 추가 또는 삭제** 클릭
2. 다음 항목 선택:
   - `.../auth/userinfo.email`
   - `.../auth/userinfo.profile`
3. **업데이트** → **저장 후 계속**

#### 1-4. 테스트 사용자 추가 (개발 중)
1. **테스트 사용자** → **ADD USERS**
2. 테스트할 Gmail 계정 추가
3. **저장 후 계속**

#### 1-5. OAuth 2.0 클라이언트 ID 생성
1. 좌측 메뉴 → **API 및 서비스** → **사용자 인증 정보**
2. **+ 사용자 인증 정보 만들기** → **OAuth 2.0 클라이언트 ID**
3. 애플리케이션 유형: **웹 애플리케이션**
4. 이름: `Web Client`
5. **승인된 JavaScript 원본** (개발):
   ```
   http://localhost:3000
   ```
6. **승인된 리디렉션 URI** (중요!):
   ```
   https://<YOUR_SUPABASE_PROJECT_ID>.supabase.co/auth/v1/callback
   http://localhost:3000/auth/callback
   ```
   > ⚠️ `<YOUR_SUPABASE_PROJECT_ID>`를 본인의 Supabase 프로젝트 ID로 변경하세요!

7. **만들기** 클릭
8. **클라이언트 ID**와 **클라이언트 보안 비밀번호** 복사 (다음 단계에서 사용)

---

### Step 2: Supabase Dashboard 설정

1. Supabase Dashboard 접속: https://supabase.com/dashboard
2. 프로젝트 선택
3. 좌측 메뉴 → **Authentication** → **Providers**
4. **Google** 클릭
5. **Enable Google Provider** 토글 활성화
6. Google Cloud Console에서 복사한 정보 입력:
   - **Client ID (for OAuth)**: `<클라이언트 ID>`
   - **Client Secret (for OAuth)**: `<클라이언트 보안 비밀번호>`
7. **Save** 클릭

---

### Step 3: 프로덕션 배포 시 추가 설정

Vercel 배포 후:

1. **Google Cloud Console** → **승인된 리디렉션 URI**에 추가:
   ```
   https://yourdomain.com/auth/callback
   ```

2. **Supabase Dashboard** → **Authentication** → **URL Configuration**:
   - **Site URL**: `https://yourdomain.com`
   - **Redirect URLs**: `https://yourdomain.com/**`

---

## 2. Kakao OAuth 설정

### Step 1: Kakao Developers 설정

#### 2-1. 애플리케이션 등록
1. https://developers.kakao.com/ 접속
2. **내 애플리케이션** → **애플리케이션 추가하기**
3. 앱 이름, 회사명 입력
4. **저장** 클릭

#### 2-2. 앱 키 확인
1. **앱 설정** → **요약 정보**
2. **REST API 키** 복사 (Client ID로 사용)

#### 2-3. 플랫폼 설정
1. **앱 설정** → **플랫폼**
2. **Web 플랫폼 등록** 클릭
3. 사이트 도메인 입력:
   - 개발: `http://localhost:3000`
   - 프로덕션: `https://yourdomain.com`
4. **저장** 클릭

#### 2-4. Redirect URI 설정
1. **제품 설정** → **카카오 로그인**
2. **활성화 설정** 상태: **ON**
3. **Redirect URI 등록** 클릭
4. 다음 URI 추가:
   ```
   https://<YOUR_SUPABASE_PROJECT_ID>.supabase.co/auth/v1/callback
   http://localhost:3000/auth/callback
   ```
   > ⚠️ `<YOUR_SUPABASE_PROJECT_ID>`를 본인의 Supabase 프로젝트 ID로 변경하세요!

5. **저장** 클릭

#### 2-5. 동의 항목 설정
1. **제품 설정** → **카카오 로그인** → **동의항목**
2. 다음 항목 **필수 동의**로 설정:
   - 닉네임
   - 프로필 사진
   - 카카오계정(이메일)
3. **저장** 클릭

#### 2-6. Client Secret 생성
1. **제품 설정** → **카카오 로그인** → **보안**
2. **Client Secret** → **코드 생성** 클릭
3. 생성된 코드 옆 **활성화** 상태로 변경
4. **Client Secret** 값 복사 (다음 단계에서 사용)

---

### Step 2: Supabase Dashboard 설정

1. Supabase Dashboard 접속: https://supabase.com/dashboard
2. 프로젝트 선택
3. 좌측 메뉴 → **Authentication** → **Providers**
4. **Kakao** 클릭
5. **Enable Kakao Provider** 토글 활성화
6. Kakao Developers에서 복사한 정보 입력:
   - **Client ID**: `<REST API 키>`
   - **Client Secret**: `<생성한 Client Secret>`
7. **Save** 클릭

---

### Step 3: 프로덕션 배포 시 추가 설정

Vercel 배포 후:

1. **Kakao Developers** → **플랫폼**에 프로덕션 도메인 추가:
   ```
   https://yourdomain.com
   ```

2. **Redirect URI**에 추가:
   ```
   https://yourdomain.com/auth/callback
   ```

---

## 3. Supabase URL Configuration

### 개발 환경
1. Supabase Dashboard → **Authentication** → **URL Configuration**
2. **Site URL**: `http://localhost:3000`
3. **Redirect URLs** (Add URL):
   ```
   http://localhost:3000/**
   ```

### 프로덕션 환경
1. **Site URL**: `https://yourdomain.com`
2. **Redirect URLs**:
   ```
   https://yourdomain.com/**
   ```

---

## 4. 환경 변수 설정

`.env.local` 파일 확인:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://<YOUR_PROJECT_ID>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key

# Site URL (소셜 로그인 리디렉션용)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

프로덕션 배포 시 Vercel 환경 변수:
```bash
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

---

## 5. 테스트

### 5-1. 개발 서버 실행
```bash
yarn dev
```

### 5-2. 소셜 로그인 테스트
1. http://localhost:3000/login 접속
2. **구글로 계속하기** 또는 **카카오로 계속하기** 클릭
3. Google/Kakao 계정으로 로그인
4. 권한 동의 화면에서 **동의** 클릭
5. `/dashboard`로 리디렉션 확인

### 5-3. Supabase Dashboard 확인
1. **Authentication** → **Users**
2. 새로운 사용자가 등록되었는지 확인
3. Provider 컬럼에 `google` 또는 `kakao` 표시 확인

---

## 6. 문제 해결

### Google 로그인 시 "redirect_uri_mismatch" 에러
- Google Cloud Console → **승인된 리디렉션 URI**에 정확한 URI 추가 확인
- Supabase 프로젝트 ID가 올바른지 확인

### Kakao 로그인 시 "KOE320" 에러
- Kakao Developers → **Redirect URI**가 정확한지 확인
- Site URL이 플랫폼에 등록되었는지 확인

### 로그인 후 리디렉션이 안 됨
- `.env.local`의 `NEXT_PUBLIC_SITE_URL` 확인
- Supabase Dashboard → **URL Configuration** → **Site URL** 확인

### 테스트 사용자만 로그인 가능 (Google)
- OAuth 동의 화면이 "테스트" 모드입니다.
- 프로덕션 배포 시 Google OAuth 앱 검토 신청 필요

---

## 7. 프로덕션 체크리스트

배포 전 확인 사항:

- [ ] Google Cloud Console - 프로덕션 도메인 리디렉션 URI 추가
- [ ] Kakao Developers - 프로덕션 도메인 플랫폼/리디렉션 URI 추가
- [ ] Supabase URL Configuration - Site URL을 프로덕션 도메인으로 변경
- [ ] Vercel 환경 변수 - `NEXT_PUBLIC_SITE_URL` 설정
- [ ] Google OAuth 앱 검토 신청 (일반 사용자 로그인 허용)

---

## 8. 참고 문서

- [Supabase Auth Docs](https://supabase.com/docs/guides/auth/social-login)
- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [Kakao Login API](https://developers.kakao.com/docs/latest/ko/kakaologin/common)
