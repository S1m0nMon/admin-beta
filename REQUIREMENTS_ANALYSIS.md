# 사용자 관리 페이지 요구사항 분석

## 현재 코드 위치
- 사용자 목록 페이지: `src/pages/UserListPage.tsx`
- 사용자 상세 페이지: `src/pages/UserDetailPage.tsx`

---

## 1. 테이블 컬럼 구조 변경

### 요구사항
- 필수 노출 컬럼: Application ID, 이름, 이메일, 학번, 진행상황, 서류별 상황
- 추가 필드: 차수, 대학교, 학위구분, 연번, 결제 여부, 관납료 납부 여부, 비고

### 현재 상태 (`UserListPage.tsx` 401-571줄)
```typescript
const columns = [
  { title: 'Application ID', ... },
  { title: '이름', ... },
  { title: '이메일', ... },
  { title: '학번', ... },
  { title: '진행상황', ... },
  { title: '차수', ... },        // ✅ 있음
  { title: '대학교', ... },      // ✅ 있음
  { title: '학위구분', ... },    // ✅ 있음
  { title: '연번', ... },        // ✅ 있음
  { title: '결제여부', ... },     // ❌ 아이콘으로 표시 (TRUE/FALSE로 변경 필요)
  { title: '관납료', ... },       // ❌ 아이콘으로 표시 (TRUE/FALSE로 변경 필요)
  { title: '비고', ... },         // ✅ 있음
];
```

### 수정 필요 사항
1. **서류별 상황 컬럼 추가** (현재 없음)
   - 서류들의 상태를 요약해서 보여주는 컬럼 필요
   - 예: "승인 3/보완 1/대기 2" 형태로 표시

2. **결제 여부 컬럼** (435-534줄)
   - 현재: CheckCircleOutlined/CloseCircleOutlined 아이콘
   - 변경: `TRUE` / `FALSE` 텍스트로 표시
   - 조건: `paymentStatus === 'paid'` → TRUE

3. **관납료 납부 여부 컬럼** (536-546줄)
   - 현재: CheckCircleOutlined/CloseCircleOutlined 아이콘
   - 변경: `TRUE` / `FALSE` 텍스트로 표시
   - 조건: `receiptNumber` 존재 → TRUE

---

## 2. 서류별 상황 컬럼 추가

### 요구사항
- 서류의 상태를 진행상황과 병행해서 보여줌
- 전체 진행상태와 개별 서류의 상태를 한 눈에 파악

### 현재 상태
- 서류별 상황 컬럼이 없음
- `user.documents` 배열은 있지만 테이블에 표시 안됨

### 수정 필요 사항
- 새로운 컬럼 추가 필요
- 각 사용자의 `documents` 배열을 분석하여 상태별 개수 표시
- 예시: "승인: 3, 검토중: 1, 보완요청: 1, 제출대기: 2"

---

## 3. 보완 요청 조회 기능

### 요구사항
- 상태가 '보완 요청 중'인 경우, 상태 tag 클릭 시 보완 요청 중인 서류와 보완 사유가 모달 형태로 보여짐

### 현재 상태 (`UserListPage.tsx` 649-654줄, 915-1050줄)
```typescript
const handleProgressStatusClick = (user: User) => {
  if (user.progressStatus === '보완 요청 중' || user.progressStatus === '보완 서류 요청') {
    setSelectedUserForSupplement(user);
    setSupplementModalVisible(true);
  }
};
```

### 수정 필요 사항
- ✅ 이미 구현되어 있음
- 다만 모달에서 보여주는 서류 상태가 `'보완'`인데 (`946줄`), 실제 상태값이 다를 수 있음
- `UserDetailPage.tsx`에서는 `'보완요청'` 사용 → 일관성 필요

---

## 4. 검색 바 기능

### 요구사항
- 총 5개의 필드로 조회 가능: Application id, 이름, 학번, 이메일, 생년월일
- 조회하고자 하는 필드 선택 가능

### 현재 상태 (`UserListPage.tsx` 747-781줄, 582-605줄)
```typescript
// 검색 필드 선택 ✅ 구현됨
<Select value={searchField} onChange={setSearchField}>
  <Option value="id">Application ID</Option>
  <Option value="name">이름</Option>
  <Option value="studentId">학번</Option>
  <Option value="birthDate">생년월일</Option>
  <Option value="email">이메일</Option>
</Select>

// 검색 로직 ✅ 구현됨
switch(searchField) {
  case 'id': return user.id.toLowerCase().includes(lowerSearch);
  case 'name': return user.name.toLowerCase().includes(lowerSearch);
  case 'studentId': return user.studentId.toLowerCase().includes(lowerSearch);
  case 'birthDate': return user.birthDate.includes(searchValue);
  case 'email': return user.email.toLowerCase().includes(lowerSearch);
}
```

### 수정 필요 사항
- ✅ 이미 구현되어 있음

---

## 5. 필터 구조 변경

### 요구사항
- 필터를 걸 수 있는 컬럼을 선제적으로 지정
- Multi select: 대학교, 학위구분, 진행상태, 차수
- Check box: 결제 완료, 출입국 연번 부여, 관납료 납부
- 필터 초기화 버튼

### 현재 상태 (`UserListPage.tsx` 784-882줄, 607-643줄)
```typescript
// Multi select 필터 ✅ 구현됨
<Form.Item name="universities">
  <Select mode="multiple" ...>대학교</Select>
</Form.Item>
<Form.Item name="degreeTypes">
  <Select mode="multiple" ...>학위구분</Select>
</Form.Item>
<Form.Item name="progressStatuses">
  <Select mode="multiple" ...>진행상태</Select>
</Form.Item>
<Form.Item name="rounds">
  <Select mode="multiple" ...>차수</Select>
</Form.Item>

// Checkbox 필터 ✅ 구현됨
<Form.Item name="isPaid" valuePropName="checked">
  <Checkbox>결제완료</Checkbox>
</Form.Item>
<Form.Item name="hasImmigrationNumber" valuePropName="checked">
  <Checkbox>출입국 연번 부여</Checkbox>
</Form.Item>
<Form.Item name="hasReceipt" valuePropName="checked">
  <Checkbox>관납료 납부</Checkbox>
</Form.Item>

// 필터 초기화 ✅ 구현됨
<Button onClick={() => {
  form.resetFields();
  setSearchText('');
  setSearchField('선택');
  setDisplayUsers(users);
}}>필터 초기화</Button>
```

### 수정 필요 사항
- ✅ 이미 구현되어 있음

---

## 6. 엑셀 다운로드 기능

### 요구사항
- 필터로 설정된 인원에 대한 다운로드
- 다운로드 시 포함되는 필드:
  - Application ID, 이름, 이메일, 학번, 국적, 진행상황, 차수, 대학교, 학위구분, 출입국 연번, 결제 여부, 관납료 일련번호, 관납료 영수번호, 여권번호, 생년월일

### 현재 상태 (`UserListPage.tsx` 656-713줄)
```typescript
const handleExcelDownload = () => {
  const excelData = displayUsers.map(user => ({
    'Application ID': user.id,
    '이름': user.name,
    '이메일': user.email,
    '학번': user.studentId,
    '국적': user.nationality,
    '진행상황': user.progressStatus,
    '차수': roundText,
    '대학교': user.university,
    '학위구분': user.degreeType,
    '출입국 연번': user.immigrationNumber || '-',
    '결제여부': user.paymentStatus === 'paid' ? '결제완료' : '미결제',
    '관납료 일련번호': user.serialNumber || '-',
    '관납료 영수번호': user.receiptNumber || '-',
    '여권번호': user.passportInfo?.passportNumber || '-',
    '생년월일': user.birthDate,
  }));
  // ... Excel 생성 및 다운로드
};
```

### 수정 필요 사항
- ✅ 이미 구현되어 있음
- 다만 `'결제여부'`가 '결제완료'/'미결제'로 표시되는데, 요구사항은 TRUE/FALSE일 수 있음
- 확인 필요: 요구사항에서는 "결제 여부"라고만 되어있고, "결제가 완료된 경우 TRUE"라고 명시

---

## 7. 비고 작성 기능

### 요구사항
- 서비스 진행 상세에서만 작성 가능
- 리스트에서 비고란의 '보기' 버튼 클릭 시 모달 노출
- 모달에 표시: 이름, 학번, 이메일, 대학교, 부처(학위/교환/한국어연수), 비고 내용

### 현재 상태
- **리스트 페이지** (`UserListPage.tsx` 1052-1120줄): 비고 모달 있음
  - 현재 표시: 이름, Application ID, 이메일, 대학교, 비고 내용
  - ❌ 학번, 부처(학위구분) 표시 안됨
  
- **상세 페이지** (`UserDetailPage.tsx` 534-573줄): 비고 작성 기능 있음
  - ✅ 비고 작성 가능

### 수정 필요 사항
- 리스트 페이지의 비고 모달에 학번, 부처(학위구분) 추가 필요

---

## 8. 서비스 진행 상세 페이지

### 요구사항
- 신청 정보: 기본 정보(이름, 이메일, 전화번호, 생년월일, 여권번호, 외국인등록번호), 학교 정보(대학교, 학번, 학위), 비고
- 제출 서류 검토 상태: 전체/승인/검토중/보완요청/제출대기

### 현재 상태 (`UserDetailPage.tsx`)

#### 신청 정보 (386-574줄)
- ✅ 기본 정보: 이름, 이메일, 전화번호, 생년월일, 여권번호, 외국인등록번호 표시됨
- ✅ 학교 정보: 대학교, 학번, 학위구분 표시됨
- ✅ 비고: 작성 가능

#### 제출 서류 검토 상태 (576-1189줄)
- ✅ 탭 구조로 전체/승인/검토중/보완요청/제출대기 구현됨
- ✅ 검토자 배정 상태 태그 표시됨 ('검토중', '검토자 대기중')

### 수정 필요 사항

#### 1. "전체" 탭에서 오퍼레이터가 서류 업로드 가능 (833-862줄, 1155-1178줄)
- 현재: 파일 업로드 영역이 있지만 `message.info('파일 업로드 기능 준비 중')` 상태
- 수정 필요: 실제 업로드 기능 구현
- 오퍼레이터가 업로드한 서류는 일괄 APPROVED 처리

#### 2. 서류 상태 매핑 확인 필요
- `UserListPage.tsx`: `'검토대기중' | '검토중' | '승인' | '보완'`
- `UserDetailPage.tsx`: `'승인' | '보완요청' | '제출됨' | '제출대기'`
- 일관성 필요

#### 3. "제출 대기" 탭에서 학교 제공 서류 처리 (1135-1185줄)
- 요구사항: 학교에서 제공하는 서류는 '제출대기'가 아닌 '업로드 대기'로 표시
- 현재: 학교 제공 서류 구분이 없음
- 수정 필요: 서류 타입에 따라 태그 구분 필요

#### 4. 서류 프리뷰 확대 보기 (727줄, 763줄, 등)
- 현재: `message.info('서류 확대 보기')` 상태
- 수정 필요: 실제 이미지 확대 모달 구현

---

## 수정 우선순위 요약

### 높음 (필수)
1. ✅ 서류별 상황 컬럼 추가 (UserListPage.tsx)
2. ✅ 결제 여부를 TRUE/FALSE로 변경 (UserListPage.tsx)
3. ✅ 관납료 납부 여부를 TRUE/FALSE로 변경 (UserListPage.tsx)
4. ✅ 비고 모달에 학번, 부처 추가 (UserListPage.tsx)
5. ✅ 서류 상태 매핑 일관성 확보 (두 파일 모두)

### 중간 (중요)
6. ⚠️ 서류 업로드 기능 구현 (UserDetailPage.tsx)
7. ⚠️ 서류 프리뷰 확대 보기 모달 구현 (UserDetailPage.tsx)
8. ⚠️ 학교 제공 서류 '업로드 대기' 태그 구분 (UserDetailPage.tsx)

### 낮음 (기능 향상)
9. ✅ 엑셀 다운로드의 결제여부 형식 확인 (TRUE/FALSE 여부)
10. ✅ 보완 요청 모달의 서류 상태값 확인



