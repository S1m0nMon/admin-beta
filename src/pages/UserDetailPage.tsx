import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Row, Col, Typography, Tag, Button, Divider, Tabs, Empty, Select, Modal, Form, Input, message, Table, Tooltip, Badge, Spin } from 'antd';
import { ArrowLeftOutlined, EditOutlined, CheckCircleOutlined, ClockCircleOutlined, ExclamationCircleOutlined, CloseCircleOutlined, DownloadOutlined, FileTextOutlined, CopyOutlined, ExpandOutlined, UploadOutlined, HistoryOutlined } from '@ant-design/icons';
import Papa from 'papaparse';

const { Title, Text } = Typography;
const { Option } = Select;

interface User {
  id: string;
  studentId: string;
  name: string;
  birthDate: string;
  email: string;
  phone: string;
  nationality: string;
  university: string;
  degreeType: string;
  progressStatus: string;
  paymentStatus: 'paid' | 'unpaid';
  paymentDate?: string;
  createdAt: string;
  foreignerRegistrationNumber?: string;
  immigrationNumber?: string;
  receiptNumber?: string;
  serialNumber?: string;
  feePaymentDate?: string;
  remarks?: string;
  address?: string;
  gender?: string;
  passportInfo?: {
    passportNumber: string;
    passportExpiry: string;
    passportIssueDate: string;
  };
  documents: {
    type: string;
    status: '승인' | '보완요청' | '제출됨' | '제출대기';
    submittedDate?: string;
    reviewedDate?: string;
    supplementReason?: string;
    reviewer?: string;
    documentImage?: string;
  }[];
  serviceHistory: {
    serviceName: '신규 외국인등록증 발급' | '체류기간 연장' | '모바일' | '은행 계좌 개설';
    requestDate: string;
    status: string;
    progress: string;
  }[];
}

const UserDetailPage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isEditModalVisible, setIsEditModalVisible] = useState<boolean>(false);
  const [selectedDocumentType, setSelectedDocumentType] = useState<string>('전체');
  const [selectedDocumentStatus, setSelectedDocumentStatus] = useState<string>('전체');
  const [form] = Form.useForm();
  const [immigrationNumberSerial, setImmigrationNumberSerial] = useState<string>('');
  const [remarks, setRemarks] = useState<string>('');
  const [isSavingRemarks, setIsSavingRemarks] = useState<boolean>(false);
  const [previewImageVisible, setPreviewImageVisible] = useState<boolean>(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string>('');
  const [additionalRequestForm] = Form.useForm();
  const [additionalRequests, setAdditionalRequests] = useState<{ type: string }[]>([]);

  // 모달이 열릴 때 배경 스크롤 방지
  useEffect(() => {
    if (isEditModalVisible || previewImageVisible) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isEditModalVisible, previewImageVisible]);

  useEffect(() => {
    setLoading(true);
    
    // CSV에서 사용자 데이터 로드
    fetch('/sample-users.csv')
      .then(response => response.text())
      .then(csvText => {
        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const users = results.data as any[];
            const foundUser = users.find((u: any) => u.id === userId);
            
            if (foundUser) {
              // 보완 서류 파싱 (형식: "서류명:사유:검토자:검토일")
              const supplementDocs: any[] = [];
              if (foundUser.supplementDocuments) {
                const supplements = foundUser.supplementDocuments.split('|');
                supplements.forEach((sup: string) => {
                  const [docType, reason, reviewer, reviewDate] = sup.split(':');
                  if (docType && reason) {
                    supplementDocs.push({
                      type: docType.trim(),
                      status: '보완요청' as const,
                      submittedDate: foundUser.createdAt || '2024-01-01',
                      reviewedDate: reviewDate?.trim(),
                      supplementReason: reason.trim(),
                      reviewer: reviewer?.trim(),
                      documentImage: `https://via.placeholder.com/300x200/FF9800/FFFFFF?text=${encodeURIComponent(docType.trim())}`
                    });
                  }
                });
              }

              // 서류 상태 파싱 (형식: "서류명:상태:제출일:검토자")
              const allDocs: any[] = [];
              if (foundUser.documentStatuses) {
                const docStatuses = foundUser.documentStatuses.split('|');
                docStatuses.forEach((docStatus: string) => {
                  const parts = docStatus.split(':');
                  const [docType, status, submittedDate, reviewer] = parts;
                  if (docType) {
                    // CSV 상태를 UI 상태로 매핑
                    let uiStatus: '승인' | '보완요청' | '제출됨' | '제출대기' = '제출대기';
                    if (status === '승인') uiStatus = '승인';
                    else if (status === '검토중') uiStatus = '제출됨';
                    else if (status === '검토대기중' || !status) uiStatus = '제출대기';

                    allDocs.push({
                      type: docType.trim(),
                      status: uiStatus,
                      submittedDate: submittedDate?.trim() || undefined,
                      reviewer: reviewer?.trim() || undefined,
                      reviewedDate: status === '승인' && submittedDate ? submittedDate : undefined,
                      // 제출된 서류만 이미지 표시 (submittedDate가 있을 때만)
                      documentImage: submittedDate ? `https://via.placeholder.com/300x200/${
                        status === '승인' ? '4CAF50' : 
                        status === '검토중' ? '3b82f6' : 
                        'fbbf24'
                      }/FFFFFF?text=${encodeURIComponent(docType.trim())}` : undefined
                    });
                  }
                });
              }

              // 사용자 데이터 구성
              const userData: User = {
                id: foundUser.id,
                studentId: foundUser.studentId,
                name: foundUser.name,
                birthDate: foundUser.birthDate,
                email: foundUser.email,
                phone: foundUser.phone,
                nationality: foundUser.nationality,
                university: foundUser.university,
                degreeType: foundUser.degreeType,
                progressStatus: foundUser.progressStatus,
                paymentStatus: foundUser.paymentStatus as 'paid' | 'unpaid',
                paymentDate: foundUser.paymentDate || undefined,
                createdAt: foundUser.createdAt,
                foreignerRegistrationNumber: foundUser.foreignerRegistrationNumber || undefined,
                immigrationNumber: foundUser.immigrationNumber || undefined,
                receiptNumber: foundUser.receiptNumber || undefined,
                serialNumber: foundUser.serialNumber || undefined,
                feePaymentDate: foundUser.feePaymentDate || undefined,
                remarks: foundUser.remarks || undefined,
                address: foundUser.address || undefined,
                gender: foundUser.gender || undefined,
                passportInfo: foundUser.passportNumber ? {
                  passportNumber: foundUser.passportNumber,
                  passportExpiry: foundUser.passportExpiry || '',
                  passportIssueDate: foundUser.passportIssueDate || ''
                } : undefined,
                documents: [...allDocs, ...supplementDocs],
                serviceHistory: [
                  {
                    serviceName: '신규 외국인등록증 발급',
                    requestDate: foundUser.createdAt,
                    status: '진행중',
                    progress: foundUser.progressStatus
                  }
                ]
              };

              setUser(userData);
              setRemarks(userData.remarks || '');

              // 출입국 연번에서 숫자 부분만 추출
              let serial = '';
              if (userData.immigrationNumber) {
                const parts = userData.immigrationNumber.split('_');
                serial = parts[parts.length - 1] || '';
              }
              setImmigrationNumberSerial(serial);

              form.setFieldsValue({
                name: userData.name,
                phone: userData.phone,
                email: userData.email,
                birthDate: userData.birthDate,
                gender: userData.gender || '',
                foreignerRegistrationNumber: userData.foreignerRegistrationNumber,
                passportNumber: userData.passportInfo?.passportNumber,
                passportExpiry: userData.passportInfo?.passportExpiry,
                passportIssueDate: userData.passportInfo?.passportIssueDate,
                address: userData.address,
                university: userData.university,
                studentId: userData.studentId,
                degreeType: userData.degreeType,
                immigrationNumberSerial: serial,
                feePaymentDate: userData.feePaymentDate,
                serialNumber: userData.serialNumber,
                receiptNumber: userData.receiptNumber,
              });
            }
            setLoading(false);
          },
          error: () => {
            setLoading(false);
          }
        });
      })
      .catch(() => {
        setLoading(false);
      });
  }, [userId]);

  const handleEditClick = () => {
    setIsEditModalVisible(true);
  };

  const handleEditSave = async () => {
    try {
      const values = await form.validateFields();
      if (user) {
        // 출입국 연번 생성
        let newImmigrationNumber = user.immigrationNumber;
        if (values.immigrationNumberSerial) {
          // 체류자격 결정 (학위/교환 = D-2, 한국어연수 = D-4)
          const visaType = values.degreeType === '한국어연수' ? 'D-4' : 'D-2';
          // 현재 연월 (예: 2511)
          const yearMonth = '2511';
          // 출입국 연번 조합: 연도_월_대학_체류자격_학위구분_연번
          newImmigrationNumber = `${yearMonth}_${values.university}_${visaType}_${values.degreeType}_${values.immigrationNumberSerial}`;
        }

        const updatedUser = {
          ...user,
          ...values,
          immigrationNumber: newImmigrationNumber,
          gender: values.gender || user.gender,
          address: values.address || user.address,
          feePaymentDate: values.feePaymentDate || user.feePaymentDate,
          serialNumber: values.serialNumber || user.serialNumber,
          receiptNumber: values.receiptNumber || user.receiptNumber,
          passportInfo: {
            ...user.passportInfo,
            passportNumber: values.passportNumber || user.passportInfo?.passportNumber || '',
            passportExpiry: values.passportExpiry || user.passportInfo?.passportExpiry || '',
            passportIssueDate: values.passportIssueDate || user.passportInfo?.passportIssueDate || ''
          }
        };
        setUser(updatedUser);
        message.success('사용자 정보가 성공적으로 수정되었습니다.');
        setIsEditModalVisible(false);
      }
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    message.success(`${label}가 복사되었습니다.`);
  };

  const handleRemarksSave = () => {
    setIsSavingRemarks(true);
    // TODO: 실제 저장 로직 구현 (CSV 업데이트 또는 API 호출)
    setTimeout(() => {
      if (user) {
        setUser({ ...user, remarks });
      }
      message.success('비고가 저장되었습니다.');
      setIsSavingRemarks(false);
    }, 500);
  };

  // 서류 상태별 필터링 함수
  const getFilteredDocuments = () => {
    if (!user) return [];
    
    let filtered = user.documents;
    
    
    // 서류 상태 필터
    if (selectedDocumentStatus !== '전체') {
      filtered = filtered.filter(doc => doc.status === selectedDocumentStatus);
    }
    
    return filtered;
  };

  // 서류 상태별 통계
  const getDocumentStats = () => {
    if (!user) return { total: 0, approved: 0, pending: 0, supplement: 0, waiting: 0 };
    
    const stats = {
      total: user.documents.length,
      approved: user.documents.filter(doc => doc.status === '승인').length,
      pending: user.documents.filter(doc => doc.status === '제출됨').length,
      supplement: user.documents.filter(doc => doc.status === '보완요청').length,
      waiting: user.documents.filter(doc => doc.status === '제출대기').length
    };
    
    return stats;
  };

  // 정보 행 컴포넌트
  const InfoRow: React.FC<{ label: string; value: string; copyable?: boolean; colSpan?: number }> = ({ 
    label, 
    value, 
    copyable = false,
    colSpan = 1 
  }) => (
    <Col span={colSpan === 2 ? 24 : 12}>
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        padding: '8px 4px',
        borderRadius: '4px',
        transition: 'background 0.3s'
      }}
      className="info-row"
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text type="secondary" style={{ fontSize: '12px', fontWeight: 500, textTransform: 'uppercase' }}>
            {label}
          </Text>
          <div>
            <Text strong style={{ fontSize: '14px' }}>{value}</Text>
          </div>
        </div>
        {copyable && (
          <Tooltip title="복사">
            <Button 
              type="text" 
              size="small" 
              icon={<CopyOutlined />}
              onClick={() => handleCopy(value, label)}
              style={{ marginLeft: '8px' }}
            />
          </Tooltip>
        )}
      </div>
    </Col>
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <Spin size="large" tip="사용자 정보를 불러오는 중..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ padding: '24px' }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/user-management')}>
          목록으로 돌아가기
        </Button>
        <Empty 
          description="사용자 정보를 찾을 수 없습니다"
          style={{ marginTop: '100px' }}
        />
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    if (status === '승인') return <CheckCircleOutlined />;
    if (status === '보완요청') return <ExclamationCircleOutlined />;
    if (status === '제출됨') return <ClockCircleOutlined />;
    if (status === '제출대기') return <CloseCircleOutlined />;
    return null;
  };

  return (
    <>
      <style>{`
        .ant-tabs-content-holder {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-height: 0;
        }
        .ant-tabs-tabpane {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-height: 0;
        }
        .user-detail-page-container {
          height: 100vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .user-detail-header {
          flex-shrink: 0;
        }
        .user-detail-tabs {
          flex: 1;
          min-height: 0;
          display: flex;
          flex-direction: column;
        }
        .user-detail-tabs .ant-tabs-content {
          flex: 1;
          min-height: 0;
          display: flex;
          flex-direction: column;
        }
        .user-detail-tabs .ant-row {
          height: 100%;
        }
      `}</style>
      <div className="user-detail-page-container" style={{ padding: '24px' }}>
        {/* 헤더 */}
      <div className="user-detail-header" style={{ marginBottom: '24px' }}>
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => navigate('/user-management')}
          style={{ marginBottom: '16px' }}
        >
          목록으로 돌아가기
        </Button>
        <div>
          <Title level={3} style={{ marginBottom: '4px' }}>서비스 상세 정보</Title>
          <Text type="secondary">Application ID: {user.id}</Text>
          <br />
          <Text type="secondary">email: {user.email}</Text>
        </div>
      </div>

      {/* 메인 탭 */}
      <Tabs
        className="user-detail-tabs"
        type="card"
        defaultActiveKey="application"
        items={[
          {
            key: 'application',
            label: '신청 정보',
            children: (
              <Row gutter={[24, 0]} style={{ height: '100%', display: 'flex' }}>
                {/* 좌측: 기본 신청 정보 */}
                <Col span={10} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <Card 
                    size="small" 
                    title={
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text strong>기본 정보</Text>
                        <Button 
                          type="text" 
                          size="small" 
                          icon={<EditOutlined />}
                          onClick={handleEditClick}
                        >
                          편집 (권한 설정이 필요한 기능입니다.)
                        </Button>
                      </div>
                    }
                    style={{ flex: '1 1 0', minHeight: 0, display: 'flex', flexDirection: 'column' }}
                    bodyStyle={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: '16px' }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      gap: '12px',
                      flex: 1,
                      overflowY: 'auto',
                      paddingRight: '8px',
                      minHeight: 0
                    }}>
                      {/* 개인정보 */}
                      <div>
                        <Title level={5} style={{ 
                          fontSize: '12px', 
                          color: '#8c8c8c', 
                          textTransform: 'uppercase', 
                          marginBottom: '12px',
                          fontWeight: 600
                        }}>
                          개인정보
                        </Title>
                        <Row gutter={[8, 0]}>
                          <InfoRow label="전체 이름" value={user.name} copyable />
                          <InfoRow label="생년월일" value={user.birthDate} copyable />
                          <InfoRow label="성별" value={user.gender || '-'} />
                          <InfoRow label="여권번호" value={user.passportInfo?.passportNumber || '-'} copyable />
                          <InfoRow label="여권만료일" value={user.passportInfo?.passportExpiry || '-'} />
                          <InfoRow label="여권발급일" value={user.passportInfo?.passportIssueDate || '-'} />
                          <InfoRow label="외국인등록번호" value={user.foreignerRegistrationNumber || '-'} />
                          <InfoRow label="주소" value={user.address || '-'} copyable />
                        </Row>
                      </div>

                      {/* 신청 당시 정보 */}
                      <div>
                        <Title level={5} style={{ 
                          fontSize: '12px', 
                          color: '#8c8c8c', 
                          textTransform: 'uppercase', 
                          marginBottom: '12px',
                          fontWeight: 600
                        }}>
                          신청 정보
                        </Title>
                        <Row gutter={[8, 0]}>
                          <InfoRow label="대학교" value={user.university} />
                          <InfoRow label="학번" value={user.studentId} copyable />
                          <Col span={12}>
                            <div style={{ padding: '8px 4px' }} className="info-row">
                              <div>
                                <Text type="secondary" style={{ fontSize: '12px', fontWeight: 500, textTransform: 'uppercase' }}>
                                  학위구분
                                </Text>
                                <div>
                                  <Text strong style={{ 
                                    fontSize: '14px',
                                    color: user.degreeType === '학위' ? '#1890ff' : 
                                           user.degreeType === '교환' ? '#52c41a' : '#fa8c16',
                                  }}>
                                    {user.degreeType}
                                  </Text>
                                </div>
                              </div>
                            </div>
                          </Col>
                          <InfoRow label="출입국연번" value={user.immigrationNumber || '-'} copyable />
                          {user.feePaymentDate && (
                            <InfoRow label="관납료 납입일" value={user.feePaymentDate} />
                          )}
                          {user.serialNumber && (
                            <InfoRow label="관납료 일련번호" value={user.serialNumber} copyable />
                          )}
                          {user.receiptNumber && (
                            <InfoRow label="관납료 영수번호" value={user.receiptNumber} copyable />
                          )}

                        </Row>
                      </div>
                      </div>

                    {/* CSS for hover effect */}
                    <style>{`
                      .info-row:hover {
                        background: #fafafa;
                      }
                    `}</style>
                  </Card>

                  {/* 비고 섹션 */}
                  <Card 
                    size="small" 
                    title={<Text strong style={{ fontSize: '14px' }}>비고 (작성할 수 있는 권한의 설정이 필요합니다.)</Text>}
                    style={{ 
                      marginTop: '16px',
                      borderRadius: '8px',
                      flex: '0 0 auto',
                      display: 'flex',
                      flexDirection: 'column',
                      minHeight: '200px'
                    }}
                    bodyStyle={{ 
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      padding: '16px',
                      overflow: 'hidden',
                      minHeight: 0
                    }}
                  >
                    <Input.TextArea
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="비고를 입력하세요"
                      maxLength={500}
                      showCount
                      style={{
                        flex: 1,
                        resize: 'none',
                        fontSize: '14px',
                        minHeight: '120px'
                      }}
                    />
                    <Button 
                      type="primary"
                      onClick={handleRemarksSave}
                      loading={isSavingRemarks}
                      block
                      style={{
                        flexShrink: 0
                      }}
                    >
                      저장
                    </Button>
                  </Card>
                </Col>

                {/* 우측: 제출 서류 현황 */}

                <Col span={14} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <Card 
                    size="small" 
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileTextOutlined />
                        <Text strong>제출 서류 검토 상태</Text>
                        <Badge count={user.documents.length} style={{ backgroundColor: '#52c41a' }} />
                      </div>
                    }
                    style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
                    bodyStyle={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: '16px' }}
                    extra={
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Text type="secondary" style={{ fontSize: '12px' }}>서류 타입:</Text>
                        <Select
                          value={selectedDocumentType}
                          onChange={setSelectedDocumentType}
                          style={{ width: 120 }}
                          size="small"
                        >
                          <Option value="전체">전체</Option>
                          {Array.from(new Set(user.documents.map(doc => doc.type))).map(type => (
                            <Option key={type} value={type}>{type}</Option>
                          ))}
                        </Select>
                      </div>
                    }
                  >
                    <Tabs
                      type="card"
                      activeKey={selectedDocumentStatus}
                      onChange={setSelectedDocumentStatus}
                      style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
                      items={[
                        {
                          key: '전체',
                          label: (
                            <span>
                              전체
                              <Badge count={getDocumentStats().total} style={{ marginLeft: '8px', backgroundColor: '#ffffff', color: '#000000', border: '1px solid #d9d9d9' }} />
                            </span>
                          ),
                          children: (
                            <div style={{ 
                              height: '100%', 
                              overflowY: 'auto',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '16px'
                            }}>
                              {getFilteredDocuments().map((doc, index) => (
                                <div 
                                  key={index}
                                  style={{ 
                                    border: '1px solid #d9d9d9',
                                    borderRadius: '8px',
                                    padding: '16px'
                                  }}
                                >
                                  {/* 서류 헤더 */}
                                  <div style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'space-between',
                                    marginBottom: '16px'
                                  }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                      {getStatusIcon(doc.status)}
                                      <div>
                                        <div><Text strong>{doc.type}</Text></div>
                                        <div><Text type="secondary" style={{ fontSize: '12px' }}>문서 ID: {40880 + index}</Text></div>
                                        {/* 검토자 배정 상태 태그 - 검토중 상태일 때만 표시 */}
                                        {doc.submittedDate && doc.status === '제출됨' && (
                                          <div style={{ marginTop: '4px' }}>
                                            {doc.reviewer ? (
                                              <Tag color="blue" style={{ fontSize: '11px', padding: '2px 6px' }}>검토중</Tag>
                                            ) : (
                                              <Tag color="orange" style={{ fontSize: '11px', padding: '2px 6px' }}>검토자 대기중</Tag>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                                      <Tag color={
                                        doc.status === '승인' ? 'success' :
                                        doc.status === '보완요청' ? 'error' :
                                        doc.status === '제출됨' ? 'processing' : 'default'
                                      }>
                                        {doc.status}
                                      </Tag>
                                    </div>
                                  </div>

                                  {/* 보완 사유 (보완요청인 경우) */}
                                  {doc.supplementReason && (
                                    <div style={{ 
                                      border: '1px solid #ffccc7',
                                      borderRadius: '8px',
                                      padding: '12px',
                                      background: '#fff1f0',
                                      marginBottom: '16px'
                                    }}>
                                      <div><Text strong style={{ fontSize: '13px', color: '#cf1322' }}>보완 요청</Text></div>
                                      <div style={{ marginTop: '8px' }}>
                                        <Text type="secondary" style={{ fontSize: '13px', fontWeight: 500 }}>거절 사유:</Text>
                                        <div style={{ marginTop: '4px' }}>
                                          <Text style={{ fontSize: '13px', color: '#cf1322' }}>• {doc.supplementReason}</Text>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {/* 제출된 서류 이미지 */}
                                  {doc.documentImage && (
                                    <div style={{ marginBottom: '16px' }}>
                                      <div><Text strong style={{ fontSize: '13px', color: '#595959' }}>
                                        {doc.status === '승인' ? '승인된 문서:' : 
                                         doc.status === '보완요청' ? '거절된 문서:' : 
                                         '제출된 문서:'}
                                      </Text></div>
                                      <div style={{ display: 'flex', gap: '12px', marginTop: '8px', flexWrap: 'wrap' }}>
                                        <div 
                                          className="document-thumbnail-group"
                                          style={{ 
                                            width: '120px',
                                            display: 'flex',
                                            flexDirection: 'column'
                                          }}
                                        >
                                          <div style={{ 
                                            position: 'relative',
                                            width: '120px',
                                            height: '160px',
                                            borderRadius: '4px',
                                            border: `2px solid ${
                                              doc.status === '승인' ? '#52c41a' :
                                              doc.status === '보완요청' ? '#ff4d4f' : '#d9d9d9'
                                            }`,
                                            background: '#f5f5f5',
                                            overflow: 'hidden'
                                          }}>
                                            <img 
                                              src={doc.documentImage} 
                                              alt={doc.type}
                                              style={{ 
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'contain',
                                                cursor: 'pointer'
                                              }}
                                              onClick={() => {
                                                if (doc.documentImage) {
                                                  setPreviewImageUrl(doc.documentImage);
                                                  setPreviewImageVisible(true);
                                                }
                                              }}
                                            />
                                            <div style={{
                                              position: 'absolute',
                                              top: '4px',
                                              left: '4px',
                                              fontSize: '10px',
                                              color: '#595959',
                                              fontWeight: 500
                                            }}>
                                              JPG
                                            </div>
                                            
                                            {/* 호버 시 나타나는 버튼들 */}
                                            <div style={{
                                              position: 'absolute',
                                              top: '4px',
                                              right: '4px',
                                              opacity: 0,
                                              transition: 'opacity 0.3s',
                                              display: 'flex',
                                              gap: '4px'
                                            }}
                                            className="document-actions"
                                            >
                                              <Tooltip title="확대 보기">
                                                <Button 
                                                  size="small" 
                                                  icon={<ExpandOutlined style={{ fontSize: '12px' }} />}
                                                  style={{ 
                                                    width: '24px', 
                                                    height: '24px',
                                                    padding: 0,
                                                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                                                    border: '1px solid #d9d9d9'
                                                  }}
                                                  onClick={() => {
                                                    setPreviewImageUrl(doc.documentImage!);
                                                    setPreviewImageVisible(true);
                                                  }}
                                                />
                                              </Tooltip>
                                            </div>
                                            
                                            <div style={{
                                              position: 'absolute',
                                              bottom: '4px',
                                              right: '4px',
                                              opacity: 0,
                                              transition: 'opacity 0.3s',
                                              display: 'flex',
                                              gap: '4px'
                                            }}
                                            className="document-actions"
                                            >
                                              <Tooltip title="다운로드">
                                                <Button 
                                                  size="small" 
                                                  icon={<DownloadOutlined style={{ fontSize: '12px' }} />}
                                                  style={{ 
                                                    width: '24px', 
                                                    height: '24px',
                                                    padding: 0,
                                                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                                                    border: '1px solid #d9d9d9'
                                                  }}
                                                  onClick={() => message.info('서류 다운로드')}
                                                />
                                              </Tooltip>
                                            </div>
                                          </div>
                                          
                                          {/* 파일명 */}
                                          <div style={{ marginTop: '8px', padding: '0 4px' }}>
                                            <Text 
                                              style={{ 
                                                fontSize: '11px', 
                                                color: '#595959',
                                                display: 'block',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap'
                                              }}
                                              title={`${doc.type}.jpg`}
                                            >
                                              {doc.type}.jpg
                                            </Text>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  )}


                                  {/* 파일 업로드 영역 (모든 서류에 표시) */}
                                  <div>
                                    <div><Text strong style={{ fontSize: '13px', color: '#595959' }}>파일 업로드</Text></div>
                                    <div 
                                      style={{
                                        border: '2px dashed #d9d9d9',
                                        borderRadius: '8px',
                                        padding: '24px',
                                        marginTop: '8px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        transition: 'border-color 0.3s',
                                        background: '#fafafa'
                                      }}
                                      onMouseEnter={(e) => e.currentTarget.style.borderColor = '#bfbfbf'}
                                      onMouseLeave={(e) => e.currentTarget.style.borderColor = '#d9d9d9'}
                                      onClick={() => message.info('파일 업로드 기능 준비 중')}
                                    >
                                      <UploadOutlined style={{ fontSize: '32px', color: '#bfbfbf', marginBottom: '8px' }} />
                                      <Text type="secondary" style={{ fontSize: '13px', textAlign: 'center' }}>
                                        파일을 드래그 앤 드롭하거나 클릭하여 선택하세요
                                      </Text>
                                      <Text type="secondary" style={{ fontSize: '11px', marginTop: '4px' }}>
                                        지원 형식: PDF, PNG, JPG, JPEG, GIF
                                      </Text>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ),
                        },
                        {
                          key: '승인',
                          label: (
                            <span>
                              승인
                              <Badge count={getDocumentStats().approved} style={{ marginLeft: '8px', backgroundColor: '#52c41a' }} />
                            </span>
                          ),
                          children: (
                            <div style={{ 
                              height: '100%', 
                              overflowY: 'auto',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '16px'
                            }}>
                              {getFilteredDocuments().filter(doc => doc.status === '승인').map((doc, index) => (
                                <div 
                                  key={index}
                                  style={{ 
                                    border: '1px solid #d9d9d9',
                                    borderRadius: '8px',
                                    padding: '16px',
                                    background: '#f6ffed',
                                    borderColor: '#b7eb8f'
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                    <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '16px' }} />
                                    <div>
                                      <div><Text strong>{doc.type}</Text></div>
                                      <div><Text type="secondary" style={{ fontSize: '12px' }}>문서 ID: {40880 + index}</Text></div>
                                    </div>
                                    <Tag color="success">승인</Tag>
                                  </div>
                                  
                                  {doc.documentImage && (
                                    <div style={{ marginBottom: '12px' }}>
                                      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                        <div style={{ 
                                          width: '120px',
                                          height: '160px',
                                          borderRadius: '4px',
                                          border: '2px solid #52c41a',
                                          background: '#f5f5f5',
                                          overflow: 'hidden'
                                        }}>
                                          <img 
                                            src={doc.documentImage} 
                                            alt={doc.type}
                                            style={{ 
                                              width: '100%',
                                              height: '100%',
                                              objectFit: 'contain'
                                            }}
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  

                                </div>
                              ))}
                              {getFilteredDocuments().filter(doc => doc.status === '승인').length === 0 && (
                                <Empty description="승인된 서류가 없습니다" />
                              )}
                            </div>
                          ),
                        },
                        {
                          key: '제출됨',
                          label: (
                            <span>
                              검토중
                              <Badge count={getDocumentStats().pending} style={{ marginLeft: '8px', backgroundColor: '#1890ff' }} />
                            </span>
                          ),
                          children: (
                            <div style={{ 
                              height: '100%', 
                              overflowY: 'auto',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '16px'
                            }}>
                              {getFilteredDocuments().filter(doc => doc.status === '제출됨').map((doc, index) => (
                                <div 
                                  key={index}
                                  style={{ 
                                    border: '1px solid #d9d9d9',
                                    borderRadius: '8px',
                                    padding: '16px',
                                    background: '#f0f9ff',
                                    borderColor: '#91d5ff'
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                    <ClockCircleOutlined style={{ color: '#1890ff', fontSize: '16px' }} />
                                    <div>
                                      <div><Text strong>{doc.type}</Text></div>
                                      <div><Text type="secondary" style={{ fontSize: '12px' }}>문서 ID: {40880 + index}</Text></div>
                                      {/* 검토자 배정 상태 태그 - 검토중 상태일 때만 표시 */}
                                      {doc.submittedDate && (
                                        <div style={{ marginTop: '4px' }}>
                                          {doc.reviewer ? (
                                            <Tag color="blue" style={{ fontSize: '11px', padding: '2px 6px' }}>검토중</Tag>
                                          ) : (
                                            <Tag color="orange" style={{ fontSize: '11px', padding: '2px 6px' }}>검토자 대기중</Tag>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                    <Tag color="processing">검토중</Tag>
                                  </div>
                                  
                                  {doc.documentImage && (
                                    <div style={{ marginBottom: '12px' }}>
                                      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                        <div style={{ 
                                          width: '120px',
                                          height: '160px',
                                          borderRadius: '4px',
                                          border: '2px solid #1890ff',
                                          background: '#f5f5f5',
                                          overflow: 'hidden'
                                        }}>
                                          <img 
                                            src={doc.documentImage} 
                                            alt={doc.type}
                                            style={{ 
                                              width: '100%',
                                              height: '100%',
                                              objectFit: 'contain'
                                            }}
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  
                                </div>
                              ))}
                              {getFilteredDocuments().filter(doc => doc.status === '제출됨').length === 0 && (
                                <Empty description="검토중인 서류가 없습니다" />
                              )}
                            </div>
                          ),
                        },
                        {
                          key: '보완요청',
                          label: (
                            <span>
                              보완요청
                              <Badge count={getDocumentStats().supplement} style={{ marginLeft: '8px', backgroundColor: '#ff4d4f' }} />
                            </span>
                          ),
                          children: (
                            <div style={{ 
                              height: '100%', 
                              overflowY: 'auto',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '16px'
                            }}>
                              {getFilteredDocuments().filter(doc => doc.status === '보완요청').map((doc, index) => (
                                <div 
                                  key={index}
                                  style={{ 
                                    border: '1px solid #ffccc7',
                                    borderRadius: '8px',
                                    padding: '16px',
                                    background: '#fff1f0'
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                    <ExclamationCircleOutlined style={{ color: '#ff4d4f', fontSize: '16px' }} />
                                    <div>
                                      <div><Text strong>{doc.type}</Text></div>
                                      <div><Text type="secondary" style={{ fontSize: '12px' }}>문서 ID: {40880 + index}</Text></div>
                                    </div>
                                    <Tag color="error">보완요청</Tag>
                                  </div>
                                  
                                  {doc.supplementReason && (
                                    <div style={{ 
                                      border: '1px solid #ffccc7',
                                      borderRadius: '8px',
                                      padding: '12px',
                                      background: '#fff1f0',
                                      marginBottom: '12px'
                                    }}>
                                      <div><Text strong style={{ fontSize: '13px', color: '#cf1322' }}>보완 사유:</Text></div>
                                      <div style={{ marginTop: '4px' }}>
                                        <Text style={{ fontSize: '13px', color: '#cf1322' }}>• {doc.supplementReason}</Text>
                                      </div>
                                    </div>
                                  )}
                                  
                                  {doc.documentImage && (
                                    <div style={{ marginBottom: '12px' }}>
                                      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                        <div style={{ 
                                          width: '120px',
                                          height: '160px',
                                          borderRadius: '4px',
                                          border: '2px solid #ff4d4f',
                                          background: '#f5f5f5',
                                          overflow: 'hidden'
                                        }}>
                                          <img 
                                            src={doc.documentImage} 
                                            alt={doc.type}
                                            style={{ 
                                              width: '100%',
                                              height: '100%',
                                              objectFit: 'contain'
                                            }}
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  
                                </div>
                              ))}
                              {getFilteredDocuments().filter(doc => doc.status === '보완요청').length === 0 && (
                                <Empty description="보완요청된 서류가 없습니다" />
                              )}
                            </div>
                          ),
                        },
                        {
                          key: '제출대기',
                          label: (
                            <span>
                              제출대기
                              <Badge count={getDocumentStats().waiting} style={{ marginLeft: '8px', backgroundColor: '#8c8c8c' }} />
                            </span>
                          ),
                          children: (
                            <div style={{ 
                              height: '100%', 
                              overflowY: 'auto',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '16px'
                            }}>
                              {getFilteredDocuments().filter(doc => doc.status === '제출대기').map((doc, index) => {
                                // 학교 제공 서류 목록
                                const schoolProvidedDocs = ['재학증명서', '등록금납입증명서', 'GKS 증명서'];
                                const isSchoolProvided = schoolProvidedDocs.includes(doc.type);
                                
                                return (
                                <div 
                                  key={index}
                                  style={{ 
                                    border: '1px solid #d9d9d9',
                                    borderRadius: '8px',
                                    padding: '16px',
                                    background: '#fafafa'
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                    <CloseCircleOutlined style={{ color: '#8c8c8c', fontSize: '16px' }} />
                                    <div>
                                      <div><Text strong>{doc.type}</Text></div>
                                      <div><Text type="secondary" style={{ fontSize: '12px' }}>문서 ID: {40880 + index}</Text></div>
                                      {/* 검토자 배정 상태 태그 - 제출대기는 아직 제출되지 않았으므로 표시하지 않음 */}
                                    </div>
                                    <Tag color={isSchoolProvided ? 'orange' : 'default'}>
                                      {isSchoolProvided ? '업로드 대기' : '제출대기'}
                                    </Tag>
                                  </div>
                                  
                                  <div style={{ 
                                    border: '2px dashed #d9d9d9',
                                    borderRadius: '8px',
                                    padding: '24px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    transition: 'border-color 0.3s',
                                    background: '#fafafa'
                                  }}
                                  onMouseEnter={(e) => e.currentTarget.style.borderColor = '#bfbfbf'}
                                  onMouseLeave={(e) => e.currentTarget.style.borderColor = '#d9d9d9'}
                                  onClick={() => message.info('파일 업로드 기능 준비 중')}
                                >
                                  <UploadOutlined style={{ fontSize: '32px', color: '#bfbfbf', marginBottom: '8px' }} />
                                  <Text type="secondary" style={{ fontSize: '13px', textAlign: 'center' }}>
                                    파일을 드래그 앤 드롭하거나 클릭하여 선택하세요
                                  </Text>
                                  <Text type="secondary" style={{ fontSize: '11px', marginTop: '4px' }}>
                                    지원 형식: PDF, PNG, JPG, JPEG, GIF
                                  </Text>
                                </div>
                                </div>
                              )})}
                              {getFilteredDocuments().filter(doc => doc.status === '제출대기').length === 0 && (
                                <Empty description="제출대기 중인 서류가 없습니다" />
                              )}
                            </div>
                          ),
                        },
                        {
                          key: '추가요청',
                          label: (
                            <span>
                              추가 요청
                              <Badge count={additionalRequests.length} style={{ marginLeft: '8px', backgroundColor: '#fa8c16' }} />
                            </span>
                          ),
                          children: (
                            <div style={{ 
                              height: '100%', 
                              overflowY: 'auto',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '16px'
                            }}>
                              {/* 추가 요청 폼 */}
                              <Card 
                                size="small"
                                title={<Text strong style={{ fontSize: '14px' }}>서류 추가 요청</Text>}
                                style={{ marginBottom: '16px' }}
                              >
                                <Form
                                  form={additionalRequestForm}
                                  layout="vertical"
                                  onFinish={(values) => {
                                    if (!user) return;
                                    
                                    // 이미 같은 서류가 있는지 확인
                                    const existingDoc = user.documents.find(doc => doc.type === values.type);
                                    if (existingDoc) {
                                      message.warning('이미 해당 서류가 존재합니다.');
                                      return;
                                    }
                                    
                                    // documents 배열에 '제출대기' 상태로 추가
                                    const newDocument = {
                                      type: values.type,
                                      status: '제출대기' as const
                                    };
                                    
                                    setUser({
                                      ...user,
                                      documents: [...user.documents, newDocument]
                                    });
                                    
                                    // additionalRequests에도 추가 (목록 표시용)
                                    setAdditionalRequests([...additionalRequests, { type: values.type }]);
                                    additionalRequestForm.resetFields();
                                    message.success('서류 추가 요청이 생성되었습니다.');
                                  }}
                                >
                                  <Form.Item
                                    name="type"
                                    label="서류 종류"
                                    rules={[{ required: true, message: '서류 종류를 선택해주세요' }]}
                                  >
                                    <Select placeholder="서류를 선택하세요" size="large">
                                      <Option value="GKS 장학증명서">GKS 장학증명서</Option>
                                      <Option value="예치확인서">예치확인서</Option>
                                    </Select>
                                  </Form.Item>
                                  <Form.Item>
                                    <Button type="primary" htmlType="submit" block>
                                      요청 추가
                                    </Button>
                                  </Form.Item>
                                </Form>
                              </Card>

                              {/* 추가 요청 목록 */}
                              {additionalRequests.length > 0 ? (
                                additionalRequests.map((request, index) => (
                                  <div
                                    key={index}
                                    style={{
                                      border: '1px solid #ffd591',
                                      borderRadius: '8px',
                                      padding: '16px',
                                      background: '#fff7e6'
                                    }}
                                  >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                      <ExclamationCircleOutlined style={{ color: '#fa8c16', fontSize: '16px' }} />
                                      <div style={{ flex: 1 }}>
                                        <div><Text strong style={{ color: '#fa8c16' }}>{request.type}</Text></div>
                                      </div>
                                      <Button
                                        type="text"
                                        danger
                                        size="small"
                                        onClick={() => {
                                          if (!user) return;
                                          
                                          // documents 배열에서도 제거
                                          const updatedDocuments = user.documents.filter(doc => doc.type !== request.type);
                                          setUser({
                                            ...user,
                                            documents: updatedDocuments
                                          });
                                          
                                          // additionalRequests에서도 제거
                                          setAdditionalRequests(additionalRequests.filter((_, i) => i !== index));
                                          message.success('요청이 삭제되었습니다.');
                                        }}
                                      >
                                        삭제
                                      </Button>
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <Empty description="추가 요청된 서류가 없습니다" />
                              )}
                            </div>
                          ),
                        },
                      ]}
                    />
                  </Card>
                </Col>
              </Row>
            ),
          },
          {
            key: 'document-history',
            label: '서류 검토 이력',
            children: (
              <Card 
                size="small"
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <HistoryOutlined />
                      <Text strong>서류 제출 이력</Text>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Text type="secondary" style={{ fontSize: '12px' }}>필터:</Text>
                      <Select
                        value={selectedDocumentType}
                        onChange={setSelectedDocumentType}
                        style={{ width: 150 }}
                        size="small"
                      >
                        <Option value="전체">전체 서류</Option>
                        {Array.from(new Set(user.documents.map(doc => doc.type))).map(type => (
                          <Option key={type} value={type}>{type}</Option>
                        ))}
                      </Select>
                    </div>
                  </div>
                }
                style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
                bodyStyle={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: '16px' }}
              >
                <div style={{ 
                  height: '100%',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '24px',
                  minHeight: 0
                }}>
                  {(selectedDocumentType === '전체' 
                    ? user.documents 
                    : user.documents.filter(doc => doc.type === selectedDocumentType)
                  )
                  .sort((a, b) => {
                    // 제출일이 있는 것을 우선, 그 다음 최신순
                    if (!a.submittedDate && !b.submittedDate) return 0;
                    if (!a.submittedDate) return 1;
                    if (!b.submittedDate) return -1;
                    return new Date(b.submittedDate).getTime() - new Date(a.submittedDate).getTime();
                  })
                  .map((doc, index) => (
                    <div key={index} style={{ display: 'flex', gap: '16px' }}>
                      {/* 좌측: 원형 아이콘 */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: '100%' }}>
                        <div style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: `2px solid ${
                            doc.status === '승인' ? '#bae7ff' :
                            doc.status === '보완요청' ? '#ffccc7' :
                            doc.status === '제출됨' ? '#d9d9d9' : '#f0f0f0'
                          }`,
                          background: doc.status === '승인' ? '#e6f7ff' :
                                     doc.status === '보완요청' ? '#fff1f0' :
                                     doc.status === '제출됨' ? '#fafafa' : '#f5f5f5'
                        }}>
                          <UploadOutlined style={{ 
                            fontSize: '16px',
                            color: doc.status === '승인' ? '#1890ff' :
                                   doc.status === '보완요청' ? '#ff4d4f' :
                                   doc.status === '제출됨' ? '#8c8c8c' : '#d9d9d9'
                          }} />
                        </div>
                      </div>

                      {/* 우측: 서류 정보 */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        {/* 날짜 및 상태 */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
                          {doc.submittedDate ? (
                            <Text type="secondary" style={{ fontSize: '13px' }}>
                              {doc.submittedDate}
                            </Text>
                          ) : (
                            <Text type="secondary" style={{ fontSize: '13px', fontStyle: 'italic' }}>
                              서류 요청 중
                            </Text>
                          )}
                          <Tag color={
                            doc.status === '승인' ? 'success' :
                            doc.status === '보완요청' ? 'error' :
                            doc.status === '제출됨' ? 'processing' : 'default'
                          }>
                            {doc.status}
                          </Tag>
                        </div>

                        {/* 서류 썸네일 (제출된 서류인 경우) */}
                        {doc.submittedDate && (
                          <div style={{ marginBottom: '12px' }}>
                            <div style={{ marginBottom: '8px' }}>
                              <Text strong style={{ fontSize: '13px', color: '#595959' }}>제출된 서류:</Text>
                            </div>
                            {doc.documentImage ? (
                              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                <div 
                                  className="history-thumbnail-group"
                                  style={{ 
                                    width: '120px',
                                    display: 'flex',
                                    flexDirection: 'column'
                                  }}
                                >
                                  <div style={{ 
                                    position: 'relative',
                                    width: '120px',
                                    height: '160px',
                                    borderRadius: '4px',
                                    border: `2px solid ${
                                      doc.status === '승인' ? '#52c41a' :
                                      doc.status === '보완요청' ? '#ff4d4f' : '#d9d9d9'
                                    }`,
                                    background: '#f5f5f5',
                                    overflow: 'hidden'
                                  }}>
                                    <img 
                                      src={doc.documentImage} 
                                      alt={doc.type}
                                      style={{ 
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'contain',
                                        cursor: 'pointer'
                                      }}
                                    />
                                    <div style={{
                                      position: 'absolute',
                                      top: '4px',
                                      left: '4px',
                                      fontSize: '10px',
                                      color: '#595959',
                                      fontWeight: 500
                                    }}>
                                      JPG
                                    </div>
                                    
                                    {/* 호버 버튼 */}
                                    <div style={{
                                      position: 'absolute',
                                      top: '4px',
                                      right: '4px',
                                      opacity: 0,
                                      transition: 'opacity 0.3s'
                                    }}
                                    className="history-actions">
                                      <Tooltip title="확대 보기">
                                        <Button 
                                          size="small" 
                                          icon={<ExpandOutlined style={{ fontSize: '12px' }} />}
                                          style={{ 
                                            width: '24px', 
                                            height: '24px',
                                            padding: 0,
                                            boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                                            border: '1px solid #d9d9d9'
                                          }}
                                        />
                                      </Tooltip>
                                    </div>
                                    
                                    <div style={{
                                      position: 'absolute',
                                      bottom: '4px',
                                      right: '4px',
                                      opacity: 0,
                                      transition: 'opacity 0.3s'
                                    }}
                                    className="history-actions">
                                      <Tooltip title="다운로드">
                                        <Button 
                                          size="small" 
                                          icon={<DownloadOutlined style={{ fontSize: '12px' }} />}
                                          style={{ 
                                            width: '24px', 
                                            height: '24px',
                                            padding: 0,
                                            boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                                            border: '1px solid #d9d9d9'
                                          }}
                                        />
                                      </Tooltip>
                                    </div>
                                  </div>
                                  
                                  <div style={{ marginTop: '8px', padding: '0 4px' }}>
                                    <Text 
                                      style={{ 
                                        fontSize: '11px', 
                                        color: '#595959',
                                        display: 'block',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap'
                                      }}
                                      title={`${doc.type}.jpg`}
                                    >
                                      {doc.type}.jpg
                                    </Text>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div style={{ 
                                padding: '16px',
                                background: '#fafafa',
                                borderRadius: '4px',
                                textAlign: 'center'
                              }}>
                                <FileTextOutlined style={{ fontSize: '24px', color: '#bfbfbf', marginBottom: '8px' }} />
                                <div><Text type="secondary" style={{ fontSize: '12px' }}>서류 이미지 없음</Text></div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* 검토자 정보 (제출된 서류만) */}
                        {doc.submittedDate && doc.reviewer && (
                          <div>
                            <div style={{ marginBottom: '8px' }}>
                              <Text strong style={{ fontSize: '13px', color: '#595959' }}>검토자:</Text>
                            </div>
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              padding: '8px',
                              background: '#fafafa',
                              borderRadius: '4px'
                            }}>
                              {doc.status === '승인' && (
                                <CheckCircleOutlined style={{ fontSize: '12px', color: '#52c41a' }} />
                              )}
                              {doc.status === '보완요청' && (
                                <ExclamationCircleOutlined style={{ fontSize: '12px', color: '#ff4d4f' }} />
                              )}
                              <Text style={{ fontSize: '13px' }}>{doc.reviewer}</Text>
                              {doc.reviewedDate && (
                                <Text type="secondary" style={{ fontSize: '11px' }}>
                                  - {doc.reviewedDate}
                                </Text>
                              )}
                            </div>
                          </div>
                        )}

                        {/* 보완 사유 */}
                        {doc.supplementReason && (
                          <div style={{ marginTop: '12px' }}>
                            <div style={{
                              border: '1px solid #ffccc7',
                              borderRadius: '8px',
                              padding: '12px',
                              background: '#fff1f0'
                            }}>
                              <Text strong style={{ fontSize: '13px', color: '#cf1322' }}>거절 사유:</Text>
                              <div style={{ marginTop: '4px' }}>
                                <Text style={{ fontSize: '13px', color: '#cf1322' }}>• {doc.supplementReason}</Text>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

              </Card>
            ),
          },
        ]}
      />

      {/* CSS for hover effects */}
      <style>{`
        .document-thumbnail-group:hover .document-actions {
          opacity: 1 !important;
        }
        .history-thumbnail-group:hover .history-actions {
          opacity: 1 !important;
        }
      `}</style>

      {/* 정보 수정 모달 */}
      <Modal
        title="사용자 정보 수정"
        open={isEditModalVisible}
        onCancel={() => setIsEditModalVisible(false)}
        onOk={handleEditSave}
        okText="저장"
        cancelText="취소"
        width={600}
        bodyStyle={{
          maxHeight: '70vh',
          overflowY: 'auto',
          paddingRight: '8px'
        }}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Divider orientation="left">개인정보</Divider>
          <Row gutter={[16, 0]}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="전체 이름"
                rules={[{ required: true, message: '이름을 입력해주세요' }]}
              >
                <Input placeholder="전체 이름" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="birthDate"
                label="생년월일"
                rules={[{ required: true, message: '생년월일을 입력해주세요' }]}
              >
                <Input placeholder="YYYY-MM-DD" />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={[16, 0]}>
            <Col span={12}>
              <Form.Item
                name="gender"
                label="성별"
              >
                <Select placeholder="성별 선택">
                  <Option value="남">남</Option>
                  <Option value="여">여</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="foreignerRegistrationNumber"
                label="외국인등록번호"
              >
                <Input placeholder="외국인등록번호" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={[16, 0]}>
            <Col span={12}>
              <Form.Item
                name="passportNumber"
                label="여권번호"
              >
                <Input placeholder="여권번호" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="passportExpiry"
                label="여권만료일"
              >
                <Input placeholder="YYYY-MM-DD" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={[16, 0]}>
            <Col span={12}>
              <Form.Item
                name="passportIssueDate"
                label="여권발급일"
              >
                <Input placeholder="YYYY-MM-DD" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="address"
                label="주소"
              >
                <Input placeholder="주소" />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">연락처 정보</Divider>
          <Row gutter={[16, 0]}>
            <Col span={12}>
              <Form.Item
                name="email"
                label="이메일"
                rules={[
                  { required: true, message: '이메일을 입력해주세요' },
                  { type: 'email', message: '올바른 이메일 형식이 아닙니다' }
                ]}
              >
                <Input placeholder="이메일" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="phone"
                label="전화번호"
                rules={[{ required: true, message: '전화번호를 입력해주세요' }]}
              >
                <Input placeholder="전화번호" />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">신청 정보</Divider>
          <Row gutter={[16, 0]}>
            <Col span={12}>
              <Form.Item
                name="university"
                label="대학교"
                rules={[{ required: true, message: '대학교를 입력해주세요' }]}
              >
                <Input placeholder="대학교" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="studentId"
                label="학번"
                rules={[{ required: true, message: '학번을 입력해주세요' }]}
              >
                <Input placeholder="학번" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={[16, 0]}>
            <Col span={12}>
              <Form.Item
                name="degreeType"
                label="학위구분"
                rules={[{ required: true, message: '학위구분을 선택해주세요' }]}
              >
                <Select 
                  placeholder="학위구분 선택"
                >
                  <Option value="학위">학위</Option>
                  <Option value="교환">교환</Option>
                  <Option value="한국어연수">한국어연수</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="immigrationNumberSerial"
                label="출입국연번 (숫자만)"
                extra={
                  user && (
                    <Text type="secondary" style={{ fontSize: '11px' }}>
                      {(() => {
                        const serial = form.getFieldValue('immigrationNumberSerial') || immigrationNumberSerial;
                        const degreeType = form.getFieldValue('degreeType') || user.degreeType;
                        const university = form.getFieldValue('university') || user.university;
                        const visaType = degreeType === '한국어연수' ? 'D-4' : 'D-2';
                        const yearMonth = '2511';
                        return serial ? `전체: ${yearMonth}_${university}_${visaType}_${degreeType}_${serial}` : '예: 0001';
                      })()}
                    </Text>
                  )
                }
              >
                <Input 
                  placeholder="예: 0001" 
                  maxLength={4}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, '');
                    form.setFieldValue('immigrationNumberSerial', value);
                    setImmigrationNumberSerial(value);
                  }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="feePaymentDate"
                label="관납료 납입일"
              >
                <Input placeholder="YYYY-MM-DD" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={[16, 0]}>
            <Col span={12}>
              <Form.Item
                name="serialNumber"
                label="관납료 일련번호"
              >
                <Input placeholder="관납료 일련번호" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="receiptNumber"
                label="관납료 영수번호"
              >
                <Input placeholder="관납료 영수번호" />
              </Form.Item>
            </Col>
          </Row>

        </Form>
      </Modal>

      {/* 서류 이미지 확대 보기 모달 */}
      <Modal
        open={previewImageVisible}
        onCancel={() => setPreviewImageVisible(false)}
        footer={null}
        width={900}
        centered
        bodyStyle={{ padding: 0, textAlign: 'center', background: '#000' }}
      >
        {previewImageUrl && (
          <img 
            src={previewImageUrl} 
            alt="서류 확대 보기"
            style={{ 
              maxWidth: '100%', 
              maxHeight: '80vh',
              display: 'block',
              margin: '0 auto'
            }}
          />
        )}
      </Modal>
      </div>
    </>
  );
};

export default UserDetailPage;