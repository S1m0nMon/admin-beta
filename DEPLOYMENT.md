# Vercel 배포 가이드

## 📋 사전 준비

1. **Vercel 계정 생성**
   - https://vercel.com 접속
   - GitHub 계정으로 로그인

2. **GitHub 저장소 준비**
   - GitHub에 새 repository 생성
   - 로컬 프로젝트를 GitHub에 푸시

## 🚀 배포 방법

### 방법 1: Vercel CLI 사용 (추천)

#### 1단계: Vercel CLI 설치
```bash
npm install -g vercel
```

#### 2단계: Vercel 로그인
```bash
vercel login
```

#### 3단계: 프로젝트 배포
```bash
# 프로젝트 폴더에서 실행
vercel

# 프로덕션 배포
vercel --prod
```

#### 4단계: 질문에 답변
- Set up and deploy? → Y
- Which scope? → 본인 계정 선택
- Link to existing project? → N
- What's your project's name? → admin (또는 원하는 이름)
- In which directory is your code located? → ./
- Want to override the settings? → N

### 방법 2: GitHub 연동 (자동 배포)

#### 1단계: Git 초기화 및 GitHub 푸시
```bash
# Git 초기화 (아직 안했다면)
git init

# 파일 추가
git add .

# 커밋
git commit -m "Initial commit: Admin dashboard"

# GitHub 원격 저장소 추가
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git

# 푸시
git push -u origin main
```

#### 2단계: Vercel에서 프로젝트 import
1. https://vercel.com/dashboard 접속
2. "Add New" → "Project" 클릭
3. GitHub 저장소 import
4. 프로젝트 선택
5. "Deploy" 클릭

#### 3단계: 빌드 설정 확인
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

## ⚙️ 환경 변수 설정 (필요시)

Vercel Dashboard에서:
1. 프로젝트 선택
2. "Settings" → "Environment Variables"
3. 필요한 환경 변수 추가
   - 예: `VITE_API_URL`, `VITE_API_KEY` 등

## 🔄 자동 배포 설정

GitHub와 연동한 경우:
- **main 브랜치** 푸시 → 프로덕션 자동 배포
- **다른 브랜치** 푸시 → 프리뷰 배포

## 📦 프로젝트 구조

```
admin/
├── dist/                # 빌드 결과물 (자동 생성)
├── node_modules/        # 의존성
├── public/              # 정적 파일
├── src/                 # 소스 코드
│   ├── components/
│   ├── layouts/
│   ├── pages/
│   └── ...
├── index.html
├── package.json
├── vercel.json          # Vercel 설정
└── vite.config.ts
```

## 🎯 배포 후 확인사항

1. **배포 URL 확인**
   - Vercel이 자동으로 생성한 URL 확인
   - 예: `https://admin-xxxx.vercel.app`

2. **라우팅 테스트**
   - 모든 페이지 접근 가능한지 확인
   - 새로고침 시에도 정상 작동하는지 확인

3. **빌드 로그 확인**
   - Vercel Dashboard에서 빌드 로그 확인
   - 에러 발생 시 로그에서 원인 파악

## 🔧 문제 해결

### 404 에러 발생 시
- `vercel.json`의 rewrites 설정 확인
- SPA 라우팅을 위해 모든 요청이 index.html로 리다이렉트되어야 함

### 빌드 실패 시
```bash
# 로컬에서 빌드 테스트
npm run build

# 빌드 결과 미리보기
npm run preview
```

### 환경 변수 문제 시
- Vite는 `VITE_` 접두사가 있는 환경 변수만 클라이언트에 노출
- Vercel Dashboard에서 환경 변수 재확인

## 📱 커스텀 도메인 설정 (선택사항)

1. Vercel Dashboard → 프로젝트 선택
2. "Settings" → "Domains"
3. 원하는 도메인 추가
4. DNS 설정 안내에 따라 설정

## 🔐 보안 설정

1. **환경 변수 보호**
   - API 키나 민감한 정보는 절대 코드에 하드코딩하지 말 것
   - 환경 변수로 관리

2. **브랜치 보호**
   - GitHub에서 main 브랜치 보호 설정
   - Pull Request를 통한 코드 리뷰 후 머지

## 📊 성능 최적화

- Vercel은 자동으로 CDN 캐싱 적용
- 이미지 최적화 자동 적용
- Gzip 압축 자동 적용

## 🆘 추가 도움말

- Vercel 공식 문서: https://vercel.com/docs
- Vite 배포 가이드: https://vitejs.dev/guide/static-deploy.html
- React Router 배포: https://reactrouter.com/en/main/guides/deploying

