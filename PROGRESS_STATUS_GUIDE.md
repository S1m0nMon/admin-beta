# 진행상황 자동 업데이트 가이드

## 📋 진행상황 플로우

```
서류 검토 중
    ↓
보완 요청 중 ←→ 서류 검토 중 (보완 재제출 시)
    ↓
서류 준비 완료
    ↓
출입국 제출 대기
    ↓
출입국 접수 완료 ←→ 보완 서류 요청 (출입국 보완 시)
    ↓
지문등록 안내
    ↓
외국인등록증 발급 대기
    ↓
외국인등록증 발급
    ↓
외국인등록증 배포
    ↓
절차 모두 완료
```

---

## 🔄 진행상황 전환 조건

### 1. 서류 검토 중
**조건:**
- 서류가 최초 제출됨
- 또는 보완 서류가 재제출됨

**CSV 설정:**
```csv
progressStatus,documents_submitted
서류 검토 중,true
```

---

### 2. 보완 요청 중
**조건:**
- 제출한 서류 중 보완이 필요한 항목이 있음
- 또는 필수 서류 중 미제출된 서류가 있음

**CSV 설정:**
```csv
progressStatus,has_supplement_request,has_pending_docs
보완 요청 중,true,true
```

---

### 3. 서류 준비 완료
**조건:**
- 모든 필수 서류 제출 완료
- 모든 제출된 서류 승인 완료
- 미제출 서류 없음

**CSV 설정:**
```csv
progressStatus,all_docs_approved
서류 준비 완료,true
```

---

### 4. 출입국 제출 대기
**조건:**
- 서류 준비 완료 상태
- 서류 세트가 생성되어 다운로드됨

**CSV 설정:**
```csv
progressStatus,document_set_created
출입국 제출 대기,2024-01-25
```

---

### 5. 출입국 접수 완료
**조건:**
- 출입국 접수일이 지남

**CSV 설정:**
```csv
progressStatus,immigration_acceptance_date
출입국 접수 완료,2024-01-30
```

---

### 6. 보완 서류 요청
**조건:**
- 출입국 접수 완료 상태
- 출입국에서 보완 서류 요청

**CSV 설정:**
```csv
progressStatus,immigration_supplement_requested
보완 서류 요청,true
```

---

### 7. 지문등록 안내
**조건:**
- 출입국 접수 완료
- 지문등록 이벤트 생성됨

**CSV 설정:**
```csv
progressStatus,fingerprint_event_created
지문등록 안내,true
```

---

### 8. 외국인등록증 발급 대기
**조건:**
- 지문등록 완료

**CSV 설정:**
```csv
progressStatus,fingerprint_completed
외국인등록증 발급 대기,true
```

---

### 9. 외국인등록증 발급
**조건:**
- 외국인등록증 정보가 DB에 생성됨

**CSV 설정:**
```csv
progressStatus,foreigner_card_issued
외국인등록증 발급,true
```

---

### 10. 외국인등록증 배포
**조건:**
- 등록증 배포 일정 생성됨

**CSV 설정:**
```csv
progressStatus,distribution_scheduled
외국인등록증 배포,true
```

---

### 11. 절차 모두 완료
**조건:**
- 등록증 수령 확인됨

**CSV 설정:**
```csv
progressStatus,card_received
절차 모두 완료,true
```

---

## 📊 확장된 CSV 파일 구조

### 기본 정보 (기존):
```csv
id,studentId,name,email,phone,...
```

### 진행상황 관련 필드 (추가 가능):
```csv
...,immigration_submission_date,immigration_acceptance_date,immigration_supplement_requested,fingerprint_completed,foreigner_card_issued,card_received
```

---

## 💻 코드에서 사용하는 방법

### 1. 진행상황 자동 계산:
```typescript
import { calculateProgressStatus, UserProgressData } from '@/utils/progressStatusLogic';

const userData: UserProgressData = {
  documents: [
    { type: '여권사본', status: '승인', required: true, submittedDate: '2024-01-15' },
    { type: '재학증명서', status: '제출됨', required: true, submittedDate: '2024-01-20' },
    { type: '거주지 서류', status: '제출대기', required: true },
  ],
  immigrationSubmissionDate: undefined,
  immigrationAcceptanceDate: undefined,
};

const progressStatus = calculateProgressStatus(userData);
// 결과: "보완 요청 중" (미제출 필수 서류가 있음)
```

### 2. 서류 제출 시 자동 업데이트:
```typescript
import { onDocumentSubmit } from '@/utils/progressStatusLogic';

// 서류 제출 핸들러
const handleDocumentSubmit = (documentType: string) => {
  const newStatus = onDocumentSubmit(userId, documentType, currentUserData);
  updateUser({ ...user, progressStatus: newStatus });
};
```

### 3. 서류 승인 시 자동 업데이트:
```typescript
import { onDocumentApprove } from '@/utils/progressStatusLogic';

const handleApprove = (documentType: string) => {
  const newStatus = onDocumentApprove(userId, documentType, currentUserData);
  updateUser({ ...user, progressStatus: newStatus });
};
```

---

## 🎯 CSV 파일로 진행상황 관리하기

### 현재 방식 (간단):
CSV 파일에서 `progressStatus` 컬럼에 직접 입력:
```csv
id,name,progressStatus
APP-2024-001,김철수,서류 검토 중
APP-2024-002,이영희,보완 요청 중
APP-2024-003,박민수,서류 준비 완료
```

### 자동 계산 방식 (권장):
1. CSV에 상태 플래그 추가
2. 코드에서 자동 계산
3. UI에 자동 반영

**확장된 CSV:**
```csv
id,name,all_docs_approved,immigration_acceptance_date,progressStatus
APP-2024-001,김철수,false,,서류 검토 중
APP-2024-002,이영희,true,,서류 준비 완료
APP-2024-003,박민수,true,2024-01-30,출입국 접수 완료
```

---

## 🔧 구현 단계

### 단계 1: CSV 파일 확장 (선택사항)
```csv
// 추가 컬럼
immigration_submission_date,
immigration_acceptance_date,
immigration_supplement_requested,
fingerprint_completed,
foreigner_card_issued,
card_received
```

### 단계 2: 파싱 로직 수정
```typescript
Papa.parse(csvText, {
  complete: (results) => {
    const users = results.data.map(row => ({
      ...row,
      progressStatus: calculateProgressStatus({
        documents: getDocumentsFromRow(row),
        immigrationAcceptanceDate: row.immigration_acceptance_date,
        // ...
      })
    }));
  }
});
```

### 단계 3: 서류 상태 변경 시 자동 업데이트
```typescript
const handleDocumentStatusChange = (docType, newStatus) => {
  const updatedDocs = user.documents.map(doc =>
    doc.type === docType ? { ...doc, status: newStatus } : doc
  );
  
  const newProgressStatus = calculateProgressStatus({
    documents: updatedDocs,
    ...userData
  });
  
  updateUser({
    ...user,
    documents: updatedDocs,
    progressStatus: newProgressStatus
  });
};
```

---

## 📝 현재 사용 가능한 진행상황 값

CSV 파일의 `progressStatus` 컬럼에 다음 값을 사용할 수 있습니다:

1. `서류 검토 중`
2. `보완 요청 중`
3. `서류 준비 완료`
4. `출입국 제출 대기`
5. `출입국 접수 완료`
6. `보완 서류 요청`
7. `지문등록 안내`
8. `외국인등록증 발급 대기`
9. `외국인등록증 발급`
10. `외국인등록증 배포`
11. `절차 모두 완료`

---

## 🎨 진행상황별 색상

| 진행상황 | 색상 | 의미 |
|---------|------|------|
| 서류 검토 중 | 파랑 (processing) | 진행 중 |
| 보완 요청 중 | 빨강 (error) | 조치 필요 |
| 서류 준비 완료 | 초록 (success) | 완료 |
| 보완 서류 요청 | 빨강 (error) | 조치 필요 |
| 출입국 제출 대기 | 주황 (warning) | 대기 |
| 출입국 접수 완료 | 초록 (success) | 완료 |
| 지문등록 안내 | 파랑 (processing) | 진행 중 |
| 외국인등록증 발급 대기 | 주황 (warning) | 대기 |
| 외국인등록증 발급 | 초록 (success) | 완료 |
| 외국인등록증 배포 | 파랑 (processing) | 진행 중 |
| 절차 모두 완료 | 초록 (success) | 최종 완료 |

---

## 🚀 향후 개선 사항

1. **자동 계산 활성화**
   - CSV의 플래그 값으로 진행상황 자동 계산
   - 수동 입력 불필요

2. **진행상황 히스토리**
   - 상태 변경 이력 저장
   - 언제, 왜 변경되었는지 추적

3. **알림 시스템**
   - 진행상황 변경 시 자동 알림
   - 이메일/SMS 발송

4. **대시보드 통계**
   - 진행상황별 사용자 수 집계
   - 차트로 시각화

---

현재는 CSV의 `progressStatus` 컬럼을 직접 수정하여 사용하시면 됩니다!

