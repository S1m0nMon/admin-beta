# ⚡ 빠른 배포 가이드

## GitHub + Vercel 연동 (5분 완료)

### 1단계: GitHub 저장소 생성
1. https://github.com/new 접속
2. Repository name 입력 (예: admin-dashboard)
3. "Create repository" 클릭

### 2단계: 로컬 코드 푸시
터미널에서 실행:

```bash
# Git 초기화 (처음이라면)
git init

# 모든 파일 추가
git add .

# 커밋
git commit -m "Initial commit: Admin dashboard with Ant Design"

# GitHub 저장소 연결 (YOUR_USERNAME과 YOUR_REPO를 본인 것으로 변경)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git

# 브랜치 이름 확인 및 변경 (필요시)
git branch -M main

# 푸시
git push -u origin main
```

### 3단계: Vercel에 배포
1. https://vercel.com 접속 후 로그인
2. "Add New" → "Project" 클릭
3. GitHub 저장소 import
4. 방금 만든 저장소 선택
5. **아무 설정도 변경하지 않고** "Deploy" 클릭!

**완료!** 🎉

약 1-2분 후 배포 완료 메시지와 함께 URL이 제공됩니다.

---

## Vercel CLI로 배포 (더 빠름)

```bash
# Vercel CLI 설치
npm install -g vercel

# 로그인
vercel login

# 배포
vercel

# 질문 답변:
# - Set up and deploy? Y
# - Which scope? (본인 계정 선택)
# - Link to existing project? N
# - Project name? admin (또는 원하는 이름)
# - In which directory? ./ (그냥 Enter)
# - Override settings? N (그냥 Enter)
```

첫 배포는 프리뷰 환경입니다. 프로덕션 배포는:

```bash
vercel --prod
```

---

## 🎯 배포 후 할 일

1. ✅ 제공된 URL로 접속해서 확인
2. ✅ 모든 페이지 정상 작동 확인
3. ✅ 새로고침 시에도 정상 작동 확인

## 🔄 업데이트 배포

### GitHub 연동한 경우:
```bash
git add .
git commit -m "Update: 설명"
git push
```
→ 자동으로 재배포됩니다!

### Vercel CLI 사용한 경우:
```bash
vercel --prod
```

---

## 📱 커스텀 도메인 추가 (선택사항)

1. Vercel Dashboard에서 프로젝트 선택
2. Settings → Domains
3. 도메인 추가
4. DNS 설정 안내에 따라 설정

---

## ⚠️ 주의사항

1. **환경 변수가 필요한 경우**
   - Vercel Dashboard → Settings → Environment Variables에서 추가

2. **빌드 에러 발생 시**
   ```bash
   # 로컬에서 빌드 테스트
   npm run build
   ```

3. **라우팅 문제 시**
   - `vercel.json` 파일이 프로젝트 루트에 있는지 확인
   - rewrites 설정이 올바른지 확인

---

## 🎉 성공!

배포가 완료되면 Vercel이 다음을 제공합니다:
- ✅ HTTPS가 자동 설정된 URL
- ✅ 전세계 CDN을 통한 빠른 로딩
- ✅ 자동 SSL 인증서
- ✅ Git push 시 자동 재배포

**배포 URL 예시:**
`https://admin-xxxx.vercel.app`

