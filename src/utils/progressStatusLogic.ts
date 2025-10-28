/**
 * 진행상황 자동 업데이트 로직
 * 
 * 이 파일은 사용자의 서류 상태, 출입국 정보 등을 기반으로
 * 진행상황을 자동으로 계산하고 업데이트합니다.
 */

// 진행상황 타입 정의
export type ProgressStatus = 
  | '서류 검토 중'
  | '보완 요청 중'
  | '서류 준비 완료'
  | '보완 서류 요청'
  | '출입국 제출 대기'
  | '출입국 접수 완료'
  | '지문등록 안내'
  | '외국인등록증 발급 대기'
  | '외국인등록증 발급'
  | '외국인등록증 배포'
  | '절차 모두 완료';

// 서류 상태 타입
export type DocumentStatus = '승인' | '보완요청' | '제출됨' | '제출대기';

// 사용자 데이터 인터페이스 (진행상황 계산용)
export interface UserProgressData {
  documents: {
    type: string;
    status: DocumentStatus;
    submittedDate?: string;
    required: boolean;  // 필수 서류인지
  }[];
  immigrationSubmissionDate?: string;  // 출입국 제출일
  immigrationAcceptanceDate?: string;  // 출입국 접수일
  immigrationSupplementRequested?: boolean;  // 출입국 보완 요청 여부
  immigrationSupplementCompleted?: boolean;  // 출입국 보완 완료 여부
  fingerprintRegistrationEvent?: boolean;  // 지문등록 이벤트 생성 여부
  fingerprintRegistrationCompleted?: boolean;  // 지문등록 완료 여부
  foreignerCardIssued?: boolean;  // 외국인등록증 발급 여부
  foreignerCardDistributionScheduled?: boolean;  // 배포 일정 생성 여부
  foreignerCardReceived?: boolean;  // 등록증 수령 확인 여부
}

/**
 * 진행상황 자동 계산 함수
 * @param userData 사용자의 현재 데이터
 * @returns 계산된 진행상황
 */
export function calculateProgressStatus(userData: UserProgressData): ProgressStatus {
  const { documents } = userData;

  // 필수 서류 목록
  const requiredDocs = documents.filter(doc => doc.required);
  
  // 제출된 서류 수
  const submittedDocs = documents.filter(doc => doc.submittedDate);
  
  // 승인된 서류 수
  const approvedDocs = documents.filter(doc => doc.status === '승인');
  
  // 보완 요청된 서류가 있는지
  const hasSupplementRequest = documents.some(doc => doc.status === '보완요청');
  
  // 제출 대기 중인 서류가 있는지
  const hasPendingDocs = documents.some(doc => doc.status === '제출대기' && doc.required);

  // 1. 절차 모두 완료
  if (userData.foreignerCardReceived) {
    return '절차 모두 완료';
  }

  // 2. 외국인등록증 배포
  if (userData.foreignerCardDistributionScheduled) {
    return '외국인등록증 배포';
  }

  // 3. 외국인등록증 발급
  if (userData.foreignerCardIssued) {
    return '외국인등록증 발급';
  }

  // 4. 외국인등록증 발급 대기
  if (userData.fingerprintRegistrationCompleted) {
    return '외국인등록증 발급 대기';
  }

  // 5. 지문등록 안내
  if (userData.fingerprintRegistrationEvent) {
    return '지문등록 안내';
  }

  // 6. 보완 서류 요청 (출입국)
  if (userData.immigrationAcceptanceDate && userData.immigrationSupplementRequested && !userData.immigrationSupplementCompleted) {
    return '보완 서류 요청';
  }

  // 7. 출입국 접수 완료
  if (userData.immigrationAcceptanceDate) {
    return '출입국 접수 완료';
  }

  // 8. 출입국 제출 대기
  if (userData.immigrationSubmissionDate) {
    return '출입국 제출 대기';
  }

  // 9. 서류 준비 완료
  // 모든 필수 서류가 승인되었고, 제출 대기 서류가 없는 경우
  if (requiredDocs.length > 0 && 
      requiredDocs.every(doc => doc.status === '승인') && 
      !hasPendingDocs) {
    return '서류 준비 완료';
  }

  // 10. 보완 요청 중
  // 보완 요청된 서류가 있거나, 미제출 필수 서류가 있는 경우
  if (hasSupplementRequest || hasPendingDocs) {
    return '보완 요청 중';
  }

  // 11. 서류 검토 중
  // 기본 상태: 서류가 제출되었고 검토 중
  return '서류 검토 중';
}

/**
 * 진행상황별 색상 반환
 * @param status 진행상황
 * @returns Ant Design Tag color
 */
export function getProgressStatusColor(status: ProgressStatus): string {
  const colorMap: Record<ProgressStatus, string> = {
    '서류 검토 중': 'processing',  // 파랑
    '보완 요청 중': 'error',  // 빨강
    '서류 준비 완료': 'success',  // 초록
    '보완 서류 요청': 'error',  // 빨강
    '출입국 제출 대기': 'warning',  // 주황
    '출입국 접수 완료': 'success',  // 초록
    '지문등록 안내': 'processing',  // 파랑
    '외국인등록증 발급 대기': 'warning',  // 주황
    '외국인등록증 발급': 'success',  // 초록
    '외국인등록증 배포': 'processing',  // 파랑
    '절차 모두 완료': 'success',  // 초록
  };

  return colorMap[status] || 'default';
}

/**
 * 진행상황 업데이트 트리거 함수
 * 
 * 다음 액션들이 발생할 때 이 함수를 호출하여 진행상황을 자동 업데이트:
 * - 서류 제출
 * - 서류 승인/보완 요청
 * - 출입국 제출
 * - 출입국 접수
 * - 지문등록 이벤트 생성
 * - 지문등록 완료
 * - 외국인등록증 발급
 * - 배포 일정 생성
 * - 등록증 수령 확인
 */
export function updateProgressStatus(
  currentData: UserProgressData
): { progressStatus: ProgressStatus; reason: string } {
  const newStatus = calculateProgressStatus(currentData);
  
  // 변경 사유를 생성 (로그용)
  const reason = generateProgressChangeReason(currentData, newStatus);
  
  return { progressStatus: newStatus, reason };
}

/**
 * 진행상황 변경 사유 생성
 */
function generateProgressChangeReason(
  data: UserProgressData,
  newStatus: ProgressStatus
): string {
  switch (newStatus) {
    case '서류 검토 중':
      return '서류가 제출되어 검토를 시작합니다.';
    case '보완 요청 중':
      const supplementDocs = data.documents.filter(doc => doc.status === '보완요청');
      const pendingDocs = data.documents.filter(doc => doc.status === '제출대기' && doc.required);
      return `보완 필요: ${[...supplementDocs, ...pendingDocs].map(d => d.type).join(', ')}`;
    case '서류 준비 완료':
      return '모든 필수 서류가 승인되었습니다.';
    case '출입국 제출 대기':
      return '서류 세트가 생성되었습니다. 출입국에 제출 예정입니다.';
    case '출입국 접수 완료':
      return '출입국 접수가 완료되었습니다.';
    case '보완 서류 요청':
      return '출입국에서 보완 서류를 요청했습니다.';
    case '지문등록 안내':
      return '지문등록 예약 안내가 발송되었습니다.';
    case '외국인등록증 발급 대기':
      return '지문등록이 완료되었습니다. 외국인등록증 발급을 기다리고 있습니다.';
    case '외국인등록증 발급':
      return '외국인등록증이 발급되었습니다.';
    case '외국인등록증 배포':
      return '외국인등록증 배포 일정이 생성되었습니다.';
    case '절차 모두 완료':
      return '모든 절차가 완료되었습니다.';
    default:
      return '상태가 업데이트되었습니다.';
  }
}

/**
 * 예시: 서류 제출 시 진행상황 업데이트
 */
export function onDocumentSubmit(
  userId: string,
  documentType: string,
  currentUserData: UserProgressData
): ProgressStatus {
  // 서류 상태 업데이트
  const updatedDocuments = currentUserData.documents.map(doc =>
    doc.type === documentType
      ? { ...doc, status: '제출됨' as DocumentStatus, submittedDate: new Date().toISOString().split('T')[0] }
      : doc
  );

  // 새로운 진행상황 계산
  const newData = { ...currentUserData, documents: updatedDocuments };
  const result = updateProgressStatus(newData);
  
  console.log(`[${userId}] 진행상황 변경: ${result.progressStatus} - ${result.reason}`);
  
  return result.progressStatus;
}

/**
 * 예시: 서류 승인 시 진행상황 업데이트
 */
export function onDocumentApprove(
  userId: string,
  documentType: string,
  currentUserData: UserProgressData
): ProgressStatus {
  const updatedDocuments = currentUserData.documents.map(doc =>
    doc.type === documentType
      ? { ...doc, status: '승인' as DocumentStatus }
      : doc
  );

  const newData = { ...currentUserData, documents: updatedDocuments };
  const result = updateProgressStatus(newData);
  
  console.log(`[${userId}] 진행상황 변경: ${result.progressStatus} - ${result.reason}`);
  
  return result.progressStatus;
}

/**
 * 예시: 서류 보완 요청 시 진행상황 업데이트
 */
export function onDocumentSupplementRequest(
  userId: string,
  documentType: string,
  reason: string,
  currentUserData: UserProgressData
): ProgressStatus {
  const updatedDocuments = currentUserData.documents.map(doc =>
    doc.type === documentType
      ? { ...doc, status: '보완요청' as DocumentStatus }
      : doc
  );

  const newData = { ...currentUserData, documents: updatedDocuments };
  const result = updateProgressStatus(newData);
  
  console.log(`[${userId}] 진행상황 변경: ${result.progressStatus} - ${result.reason}`);
  
  return result.progressStatus;
}

