# 외국인 학생 체류 행정 관리 시스템 PRD

## 요약

외국인 학생들의 체류 행정 업무를 디지털화하여 관리하는 웹 기반 시스템입니다. 학생 정보 관리, 서류 처리, 데이터 입력, 진행 상황 추적 등의 기능을 통해 체류 행정 담당자들의 업무 효율성을 향상시킵니다.

**핵심 기능**: 사용자 관리, 서류 출력, 데이터 입력, 외국인등록번호 조회  
**주요 사용자**: 대학교 국제처 관리자, 체류 행정 담당자  
**기술 스택**: React + TypeScript + Ant Design + CSV 데이터

## 목표

### 1. 업무 효율성 향상
- 학생 정보를 한 곳에서 통합 관리
- 서류 처리 과정의 디지털화 및 자동화
- 반복적인 데이터 입력 작업의 간소화

### 2. 데이터 정확성 보장
- 실시간 데이터 동기화
- 서류 상태 추적 및 이력 관리
- 데이터 검증 및 오류 방지

### 3. 사용자 경험 개선
- 직관적인 인터페이스 제공
- 빠른 검색 및 필터링 기능
- 일괄 처리 기능으로 업무 시간 단축

## 목표가 아닌 것

### 1. 완전 자동화 시스템
- 모든 업무가 자동으로 처리되는 것은 아님
- 관리자의 검토 및 승인 과정은 필수

### 2. 실시간 외부 시스템 연동
- 출입국 사이트나 외부 API와의 실시간 연동은 현재 목표가 아님
- CSV 파일 기반의 데이터 관리 방식 유지

### 3. 모바일 앱 개발
- 현재는 웹 기반 시스템에 집중
- 모바일 최적화는 반응형 디자인으로 대응

## 기술적 요구사항

### 1. 사용자 목록 페이지 (UserListPage)

#### 1.1 데이터 연결 관계
```typescript
// 필수 데이터 필드
interface UserListData {
  // 기본 식별자
  id: string;                    // Application ID (고유키)
  studentId: string;             // 학번
  
  // 개인 정보
  name: string;                  // 이름
  birthDate: string;             // 생년월일 (YYYY-MM-DD)
  email: string;                 // 이메일
  phone: string;                 // 전화번호
  nationality: string;           // 국적
  gender: string;                // 성별 (남/여)
  
  // 학적 정보
  university: string;            // 대학교
  degreeType: string;            // 학위구분 (학위/교환/한국어연수)
  round: string;                 // 차수 (1/2/invalid)
  
  // 진행 정보
  progressStatus: string;        // 진행상황 (10단계)
  paymentStatus: 'paid' | 'unpaid'; // 결제여부
  paymentDate?: string;          // 결제일
  
  // 서류 정보
  foreignerRegistrationNumber?: string; // 외국인등록번호
  immigrationNumber?: string;    // 출입국 연번
  passportNumber?: string;       // 여권번호
  
  // 영수 정보
  receiptNumber?: string;        // 관납료 영수번호
  serialNumber?: string;         // 일련번호
  feePaymentDate?: string;       // 관납료 납부일
  
  // 기타
  remarks?: string;              // 비고
  createdAt: string;             // 가입일
  documentStatuses?: string;     // 서류별 상태 (파이프 구분)
}
```

#### 1.2 필터링 로직
- **다중 선택 필터**: university, degreeType, progressStatus, round
- **체크박스 필터**: paymentStatus, immigrationNumber 존재 여부, feePaymentDate 존재 여부
- **검색 필터**: 선택된 필드(전체/이름/학번/생년월일/이메일) 기반 검색

#### 1.3 서류 상태 컬럼 생성 로직
```typescript
// documentStatuses 파싱하여 컬럼별 상태 계산
const parseDocumentStatuses = (statusString: string) => {
  // "여권사본:승인:2024-01-15|사증발급확인서:승인:2024-01-16|..."
  const statusMap = {};
  statusString.split('|').forEach(doc => {
    const [type, status, date] = doc.split(':');
    statusMap[type] = { status, date };
  });
  return statusMap;
};

// 미제출 서류 계산 (학교 제공 서류 제외)
const getUnsubmittedDocs = (statusMap) => {
  const schoolDocs = ['재학증명서', '등록금납입증명서', 'GKS 증명서'];
  return Object.entries(statusMap)
    .filter(([type, data]) => !schoolDocs.includes(type) && data.status !== '승인')
    .map(([type]) => type);
};
```

### 2. 사용자 상세 페이지 (UserDetailPage)

#### 2.1 데이터 연결 관계
```typescript
interface UserDetailData extends UserListData {
  // 서류 상세 정보
  documents: {
    type: string;                // 서류 유형
    status: '승인' | '보완요청' | '제출됨' | '제출대기';
    submittedDate?: string;      // 제출일
    reviewedDate?: string;       // 검토일
    supplementReason?: string;   // 보완 사유
    reviewer?: string;           // 검토자
    documentImage?: string;      // 서류 이미지 URL
  }[];
  
  // 서비스 이력
  serviceHistory: {
    serviceName: string;         // 서비스명
    requestDate: string;         // 요청일
    status: string;              // 상태
    progress: string;            // 진행상황
  }[];
}
```

#### 2.2 서류 이미지 표시 로직
```typescript
// submittedDate가 있는 경우에만 이미지 표시
const shouldShowImage = (document) => {
  return document.submittedDate && document.documentImage;
};
```

### 3. 서류 출력 페이지 (DocumentIssuePage)

#### 3.1 데이터 연결 관계
```typescript
interface DocumentIssueData {
  // 출력 대상자 필터링
  filterCriteria: {
    progressStatus: string[];    // 진행상황 필터
    university?: string;         // 대학교 필터
    degreeType?: string;         // 학위구분 필터
  };
  
  // 서류별 출력 목록
  documentsForPrint: {
    user: User;
    documents: {
      type: string;              // 서류 유형
      status: '승인' | '미비';    // 출력 가능 여부
      missingFields?: string[];  // 미비 필드 목록
    }[];
  }[];
}
```

#### 3.2 미비 서류 체크 로직
```typescript
// 통합신청서 미비 조건
const checkMissingFields = (user, documentStatuses) => {
  const missingFields = [];
  const docStatusMap = parseDocumentStatuses(documentStatuses);
  
  // 필수 승인 서류 체크
  if (docStatusMap['여권사본'] !== '승인') missingFields.push('여권');
  if (docStatusMap['사증발급확인서'] !== '승인') missingFields.push('사증');
  if (docStatusMap['거주지 서류'] !== '승인') missingFields.push('주소');
  if (!user.immigrationNumber) missingFields.push('출입국 연번');
  
  return missingFields;
};
```

### 4. 여권 정보 입력 페이지 (PassportInputPage)

#### 4.1 데이터 연결 관계
```typescript
interface PassportInputData {
  // 필터링 조건
  filterCriteria: {
    visaInquiryStatus: 'failed'; // 사증 조회 실패
    passportReviewed: false;     // 여권 미검토
  };
  
  // 여권 정보
  passportInfo: {
    passportNumber: string;      // 여권번호
    passportExpiry: string;      // 만료일
    passportIssueDate: string;   // 발급일
    lastName: string;            // 성
    firstName: string;           // 이름
  };
  
  // 상태 관리
  visaInquiryStatus: 'success' | 'failed' | 'pending';
  passportReviewed: boolean;
}
```

#### 4.2 우선순위 필터링 로직
```typescript
// 사증 조회 실패 + 여권 미검토 학생 우선 표시
const getPriorityUsers = (users) => {
  return users.filter(user => 
    user.visaInquiryStatus === 'failed' && !user.passportReviewed
  );
};
```

### 5. 영수번호 입력 페이지 (ReceiptNumberInputPage)

#### 5.1 데이터 연결 관계
```typescript
interface ReceiptInputData {
  // 영수 정보
  receiptInfo: {
    receiptNumber: string;       // 관납료 영수번호
    serialNumber: string;        // 일련번호
    paymentDate: string;         // 납부일 (YYYY-MM-DD)
    paymentStatus: 'paid' | 'unpaid';
  };
  
  // 입력 방식
  inputMethod: 'manual' | 'csv_upload';
}
```

#### 5.2 날짜 처리 로직
```typescript
// 날짜 선택기 데이터 변환
const handleDateInput = (dateString: string) => {
  if (!dateString || dateString.trim() === '') return null;
  return dayjs(dateString);
};

// 저장 시 날짜 포맷팅
const formatDateForSave = (date: dayjs.Dayjs) => {
  return date.format('YYYY-MM-DD');
};
```

### 6. 외국인등록번호 조회 페이지 (ForeignerRegistrationInquiryPage)

#### 6.1 데이터 연결 관계
```typescript
interface ForeignerRegistrationData {
  // 조회 대상자 필터링
  filterCriteria: {
    progressStatus: string[];    // 출입국 제출 완료 이상
    university?: string;         // 대학교
    degreeType?: string;         // 학위구분
    round?: string;              // 차수
  };
  
  // 조회 정보
  inquiryInfo: {
    foreignerRegistrationNumber: string; // 외국인등록번호
    inquiryCount: number;        // 조회 횟수
    inquirySuccess: boolean;     // 조회 성공 여부
  };
}
```

#### 6.2 조회 대상자 필터링 로직
```typescript
// 출입국 제출 완료 이상인 사용자만 조회 가능
const getEligibleUsers = (users) => {
  const eligibleStatuses = [
    '출입국 접수 완료',
    '지문등록 안내',
    '외국인등록증 발급',
    '외국인등록증 배포',
    '절차 모두 완료'
  ];
  
  return users.filter(user => 
    eligibleStatuses.includes(user.progressStatus)
  );
};
```

### 7. 대시보드 페이지 (DashboardPage)

#### 7.1 데이터 연결 관계
```typescript
interface DashboardData {
  // 통계 데이터
  statistics: {
    totalUsers: number;          // 전체 사용자 수
    pendingDocuments: number;    // 대기 중인 서류 수
    dataProcessed: number;       // 데이터 처리량 (GB)
    eventsCount: number;         // 이벤트 수
  };
  
  // 진행 상황별 통계
  progressStats: {
    [status: string]: number;    // 각 진행상황별 사용자 수
  };
}
```

### 8. 공통 데이터 처리 로직

#### 8.1 CSV 파싱 및 검증
```typescript
// CSV 데이터 파싱
const parseCSVData = (csvText: string) => {
  return Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    complete: (results) => {
      return results.data.map(row => ({
        // 필수 필드 검증
        id: row.id || generateId(),
        name: row.name || '',
        // ... 기타 필드 매핑
      }));
    }
  });
};
```

#### 8.2 데이터 동기화
```typescript
// 실시간 데이터 업데이트
const updateUserData = (userId: string, updates: Partial<User>) => {
  setUsers(prevUsers => 
    prevUsers.map(user => 
      user.id === userId ? { ...user, ...updates } : user
    )
  );
};
```

### 9. 성능 최적화 요구사항

#### 9.1 데이터 로딩
- CSV 파일 크기: 10MB 이하
- 초기 로딩 시간: 3초 이내
- 페이지네이션: 10개씩 표시

#### 9.2 메모리 관리
- 사용자 데이터 캐싱
- 불필요한 리렌더링 방지
- 가상화 스크롤링 (필요시)

#### 9.3 사용자 경험
- 로딩 상태 표시
- 오류 처리 및 사용자 피드백
- 키보드 네비게이션 지원

---

**문서 버전**: 2.0  
**최종 수정일**: 2024년 12월 19일  
**작성자**: 개발팀
