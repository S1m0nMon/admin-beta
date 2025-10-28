# 샘플 데이터 관리 가이드

## CSV/Excel 파일로 샘플 데이터 관리하기

### 📁 파일 위치
```
public/
  └── sample-users.csv
```

### 📊 CSV 파일 구조

#### 컬럼 정보:
| 컬럼명 | 설명 | 필수 | 예시 |
|--------|------|------|------|
| id | Application ID | ✅ | APP-2024-001 |
| studentId | 학번 | ✅ | 2024001 |
| name | 이름 | ✅ | 김철수 |
| birthDate | 생년월일 | ✅ | 1995-03-15 |
| email | 이메일 | ✅ | kim@example.com |
| phone | 전화번호 | ✅ | 010-1234-5678 |
| nationality | 국적 | ✅ | 대한민국 |
| university | 대학교 | ✅ | 서울대학교 |
| degreeType | 학위구분 | ✅ | 학위/교환/한국어연수 |
| progressStatus | 진행상태 | ✅ | 서류제출완료/심사중/승인완료/보완 요청 |
| paymentStatus | 결제여부 | ✅ | paid/unpaid |
| paymentDate | 결제일 | ⭕ | 2024-01-10 |
| foreignerRegistrationNumber | 외국인등록번호 | ⭕ | 950315-1234567 |
| immigrationNumber | 출입국 연번 | ⭕ | 2511_서울대학교_D-2_학위_0001 |

---

## 🔧 CSV 편집 방법

### 방법 1: Excel로 편집
1. `public/sample-users.csv` 파일을 Excel로 열기
2. 데이터 수정
3. CSV UTF-8 형식으로 저장
4. 브라우저 새로고침

### 방법 2: Google Sheets로 편집
1. Google Sheets에서 CSV 파일 import
2. 데이터 수정
3. CSV로 다운로드
4. `public/sample-users.csv`에 덮어쓰기
5. 브라우저 새로고침

### 방법 3: 텍스트 에디터로 편집
```csv
id,studentId,name,birthDate,email,phone,...
APP-2024-001,2024001,김철수,1995-03-15,kim@example.com,010-1234-5678,...
```

---

## 📝 데이터 입력 규칙

### 학위구분 (degreeType)
반드시 다음 3가지 중 하나:
- `학위`
- `교환`
- `한국어연수`

### 결제여부 (paymentStatus)
반드시 다음 2가지 중 하나:
- `paid` (결제완료)
- `unpaid` (미결제)

### 진행상태 (progressStatus)
다음 중 하나:
- `서류제출완료`
- `심사중`
- `승인완료`
- `보완 요청`

### 출입국 연번 (immigrationNumber)
형식: `연도월_대학교_체류자격_학위구분_연번`
- 예시: `2511_서울대학교_D-2_학위_0001`
- 빈 칸 가능 (연번 미부여)

### 날짜 형식
- YYYY-MM-DD
- 예시: `2024-01-15`

---

## 🚀 향후 개선 방안

### 현재: 하드코딩된 샘플 데이터
```typescript
const sampleUsers: User[] = [
  { id: 'APP-2024-001', name: '김철수', ... },
  // ...
];
```

### 개선안 1: CSV 파일 로딩
```typescript
import Papa from 'papaparse';

useEffect(() => {
  fetch('/sample-users.csv')
    .then(res => res.text())
    .then(csv => {
      const result = Papa.parse(csv, { header: true });
      setUsers(result.data);
    });
}, []);
```

필요한 패키지:
```bash
npm install papaparse
npm install --save-dev @types/papaparse
```

### 개선안 2: JSON 파일 사용
```typescript
// public/sample-users.json
import sampleData from '/sample-users.json';
setUsers(sampleData);
```

### 개선안 3: API 연동
```typescript
useEffect(() => {
  fetch('/api/users')
    .then(res => res.json())
    .then(data => setUsers(data));
}, []);
```

---

## 📋 CSV 템플릿

새로운 사용자를 추가하려면 아래 형식으로 행을 추가하세요:

```csv
APP-2024-007,2024007,홍길동,2000-01-01,hong@example.com,010-9999-9999,대한민국,성균관대학교,학위,심사중,paid,2024-03-01,000101-1234567,2511_성균관대학교_D-2_학위_0001
```

---

## ⚠️ 주의사항

1. **인코딩**: UTF-8로 저장 (한글 깨짐 방지)
2. **구분자**: 쉼표(,) 사용
3. **따옴표**: 값에 쉼표가 있으면 큰따옴표로 감싸기
4. **빈 값**: 빈 칸으로 두기 (null 대신)
5. **헤더**: 첫 행은 반드시 컬럼명

---

## 🔄 데이터 동기화

현재는 코드에 하드코딩되어 있어 CSV 파일을 수정해도 반영되지 않습니다.

**CSV 파일을 실제로 사용하려면:**
1. `papaparse` 패키지 설치
2. 컴포넌트에서 CSV 파일 로드 로직 추가
3. State에 저장하여 사용

**빠른 테스트용:**
- 현재는 코드에서 직접 수정
- 향후 CSV/API 연동으로 개선 가능

---

CSV 파일이 생성되었습니다. 실제로 CSV 파일을 사용하려면 papaparse 같은 라이브러리를 설치하여 로딩 로직을 추가해야 합니다.

지금은 `public/sample-users.csv` 파일을 참고용으로 사용하고, 실제 데이터는 코드에서 수정하는 것이 더 빠릅니다!
