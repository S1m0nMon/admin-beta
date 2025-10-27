# 🔧 Vercel 배포 - 한글 사용자명 문제 해결

## 문제 상황
```
Error: An unexpected error occurred in login: TypeError: 하이어다이버시티 @ vercel 48.6.0 node-v20.19.5 win32 (x64) is not a legal HTTP header value
```

이는 Windows 사용자 이름에 한글이 포함되어 발생하는 Vercel CLI의 알려진 버그입니다.

---

## ✅ 해결 방법 1: GitHub를 통한 배포 (추천)

Vercel CLI 없이 GitHub를 통해 배포할 수 있습니다.

### 1단계: Git 초기화 및 GitHub 저장소 생성

```bash
# Git 초기화
git init

# 모든 파일 추가
git add .

# 커밋
git commit -m "Initial commit: Admin dashboard"
```

### 2단계: GitHub에 새 저장소 생성
1. https://github.com/new 접속
2. Repository name: `admin-dashboard` (원하는 이름)
3. Public 또는 Private 선택
4. **"Initialize this repository with"는 모두 체크 해제**
5. "Create repository" 클릭

### 3단계: 로컬 코드를 GitHub에 푸시

GitHub에서 제공하는 명령어를 복사해서 실행:

```bash
# GitHub에서 제공한 URL로 변경하세요
git remote add origin https://github.com/YOUR_USERNAME/admin-dashboard.git
git branch -M main
git push -u origin main
```

### 4단계: Vercel에서 배포
1. https://vercel.com 접속
2. GitHub 계정으로 로그인 (Sign Up with GitHub)
3. "Add New" → "Project" 클릭
4. Import Git Repository에서 방금 만든 저장소 선택
5. **아무 설정도 변경하지 않고** "Deploy" 클릭

**완료!** 🎉 약 1-2분 후 배포 URL이 제공됩니다.

---

## ✅ 해결 방법 2: Vercel CLI 환경변수 우회

### 옵션 A: 임시로 영문 이름 사용

```bash
# PowerShell에서 실행
$env:USERNAME = "vercel-user"
vercel login
vercel
```

### 옵션 B: Git Bash 사용

Git Bash를 설치했다면:

1. Git Bash 실행
2. 프로젝트 폴더로 이동: `cd /c/Users/ops/Desktop/admin`
3. `vercel login` 실행

---

## ✅ 해결 방법 3: Vercel Desktop App 사용

Vercel CLI 대신 Desktop App 사용:

1. https://vercel.com/download 에서 Desktop App 다운로드
2. 설치 및 로그인
3. "Import Project" 클릭
4. 프로젝트 폴더 선택

---

## 🎯 권장 방법

**GitHub를 통한 배포**가 가장 안정적이고 편리합니다:
- ✅ CLI 없이 배포 가능
- ✅ Git push만으로 자동 재배포
- ✅ 브랜치별 프리뷰 배포 자동 생성
- ✅ 팀원과 협업 용이

---

## 📝 단계별 실행 명령어

터미널에서 순서대로 실행:

```bash
# 1. Git 초기화
git init

# 2. 파일 추가
git add .

# 3. 커밋
git commit -m "feat: Admin dashboard with React + Ant Design"

# 4. GitHub 저장소와 연결 (YOUR_USERNAME 변경 필요)
git remote add origin https://github.com/YOUR_USERNAME/admin-dashboard.git

# 5. 브랜치 이름 설정
git branch -M main

# 6. 푸시
git push -u origin main
```

그 다음 Vercel 웹사이트에서 Import하면 끝!

---

## 🔄 업데이트 배포 방법

한 번 설정 후에는:

```bash
git add .
git commit -m "update: 변경 내용"
git push
```

→ 자동으로 Vercel에 재배포됩니다! 🚀

---

## ❓ 추가 도움이 필요하면

- Vercel 공식 문서: https://vercel.com/docs
- GitHub 연동 가이드: https://vercel.com/docs/deployments/git

---

## 🎉 배포 성공 체크리스트

- [ ] GitHub 저장소 생성 완료
- [ ] 로컬 코드 push 완료
- [ ] Vercel에서 프로젝트 import 완료
- [ ] 배포 URL 접속 확인
- [ ] 모든 페이지 정상 작동 확인
- [ ] 새로고침 시에도 정상 작동 확인

