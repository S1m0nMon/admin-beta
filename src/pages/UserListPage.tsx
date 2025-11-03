import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Button, Tag, Typography, Card, Input, Select, Row, Col, Form, Modal, Spin, message, Checkbox, Dropdown, Menu, Tooltip } from 'antd';
import { SearchOutlined, FilterOutlined, ExclamationCircleOutlined, CheckCircleOutlined, CloseCircleOutlined, DownloadOutlined, DownOutlined } from '@ant-design/icons';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

const { Title, Text } = Typography;
const { Option } = Select;
const { Search } = Input;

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
  immigrationNumber?: string;
  receiptNumber?: string;
  serialNumber?: string;
  feePaymentDate?: string;
  foreignerRegistrationNumber?: string;
  round?: '1' | '2' | 'invalid';
  remarks?: string;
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
}

const UserListPage: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState<string>('');
  const [searchField, setSearchField] = useState<string>('선택');
  const [supplementModalVisible, setSupplementModalVisible] = useState<boolean>(false);
  const [selectedUserForSupplement, setSelectedUserForSupplement] = useState<User | null>(null);
  const [remarksModalVisible, setRemarksModalVisible] = useState<boolean>(false);
  const [selectedUserForRemarks, setSelectedUserForRemarks] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [users, setUsers] = useState<User[]>([]);
  const [displayUsers, setDisplayUsers] = useState<User[]>([]);

  // 검색 필드가 변경되면 검색 다시 적용
  useEffect(() => {
    if (searchText) {
      applyFilters(searchText, form.getFieldsValue());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchField]);

  // CSV에서 사용자 데이터 로드
  useEffect(() => {
    setLoading(true);
    fetch('/sample-users.csv')
      .then(response => response.text())
      .then(csvText => {
        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const parsedUsers = results.data.map((row: any) => {
              // 보완 서류 파싱 (형식: "서류명:사유:검토자:검토일")
              const supplementDocs: any[] = [];
              if (row.supplementDocuments) {
                const supplements = row.supplementDocuments.split('|');
                supplements.forEach((sup: string) => {
                  const [docType, reason, reviewer, reviewDate] = sup.split(':');
                  if (docType && reason) {
                    supplementDocs.push({
                      type: docType.trim(),
                      status: '보완요청' as const,
                      submittedDate: row.createdAt || '2024-01-01',
                      reviewedDate: reviewDate?.trim(),
                      supplementReason: reason.trim(),
                      reviewer: reviewer?.trim(),
                      documentImage: `https://via.placeholder.com/300x200/FF9800/FFFFFF?text=${encodeURIComponent(docType.trim())}`
                    });
                  }
                });
              }

              // 서류 상태 파싱 (형식: "서류명:상태:제출일")
              const allDocs: any[] = [];
              if (row.documentStatuses) {
                const docStatuses = row.documentStatuses.split('|');
                docStatuses.forEach((docStatus: string) => {
                  const [docType, status, submittedDate] = docStatus.split(':');
                  if (docType) {
                    // CSV 상태를 UI 상태로 매핑
                    let uiStatus: '승인' | '보완요청' | '제출됨' | '제출대기' = '제출대기';
                    if (status === '승인') uiStatus = '승인';
                    else if (status === '검토중' || status === '검토자 대기중') uiStatus = '제출됨';
                    else if (status === '보완' || status === '보완요청') uiStatus = '보완요청';
                    else if (status === '검토대기중' || !status) uiStatus = '제출대기';

                    allDocs.push({
                      type: docType.trim(),
                      status: uiStatus,
                      submittedDate: submittedDate?.trim() || undefined,
                      reviewer: status === '승인' || status === '검토중' ? '김관리자' : undefined,
                      reviewedDate: status === '승인' && submittedDate ? submittedDate : undefined,
                      documentImage: `https://via.placeholder.com/300x200/${
                        uiStatus === '승인' ? '4CAF50' : 
                        uiStatus === '제출됨' ? '3b82f6' : 
                        uiStatus === '보완요청' ? 'fbbf24' : 
                        '94a3b8'
                      }/FFFFFF?text=${encodeURIComponent(docType.trim())}`
                    });
                  }
                });
              }

              return {
                id: row.id,
                studentId: row.studentId,
                name: row.name,
                birthDate: row.birthDate,
                email: row.email,
                phone: row.phone,
                nationality: row.nationality,
                university: row.university,
                degreeType: row.degreeType,
                progressStatus: row.progressStatus,
                paymentStatus: row.paymentStatus as 'paid' | 'unpaid',
                paymentDate: row.paymentDate || undefined,
                createdAt: row.createdAt || new Date().toISOString().split('T')[0],
                immigrationNumber: row.immigrationNumber || undefined,
                foreignerRegistrationNumber: row.foreignerRegistrationNumber || undefined,
                receiptNumber: row.receiptNumber || undefined,
                serialNumber: row.serialNumber || undefined,
                feePaymentDate: row.feePaymentDate || undefined,
                round: row.round as '1' | '2' | 'invalid' || '1',
                remarks: row.remarks || undefined,
                passportInfo: row.passportNumber ? {
                  passportNumber: row.passportNumber,
                  passportExpiry: row.passportExpiry || '',
                  passportIssueDate: row.passportIssueDate || ''
                } : undefined,
                documents: [...allDocs, ...supplementDocs]
              };
            }) as User[];
            setUsers(parsedUsers);
            setDisplayUsers(parsedUsers);
            setLoading(false);
          },
          error: (error: Error) => {
            console.error('CSV 파싱 에러:', error);
            setLoading(false);
          }
        });
      })
      .catch((error: Error) => {
        console.error('CSV 로드 에러:', error);
        setLoading(false);
      });
  }, []);

  // 샘플 데이터 (더 이상 사용 안함 - CSV에서 로드)
  const _sampleUsers: User[] = [
    {
      id: 'APP-2024-001',
      studentId: '2024001',
      name: '김철수',
      birthDate: '1995-03-15',
      email: 'kim@example.com',
      phone: '010-1234-5678',
      nationality: '대한민국',
      university: '서울대학교',
      degreeType: '학위',
      progressStatus: '보완 요청',
      paymentStatus: 'paid',
      paymentDate: '2024-01-10',
      createdAt: '2024-01-15',
      passportInfo: {
        passportNumber: 'M12345678',
        passportExpiry: '2030-12-31',
        passportIssueDate: '2020-12-31'
      },
      documents: [
        {
          type: '여권사본',
          status: '승인',
          submittedDate: '2024-01-15',
          reviewedDate: '2024-01-16',
          reviewer: '김관리자',
          documentImage: 'https://via.placeholder.com/300x200/4CAF50/FFFFFF?text=여권사본'
        },
        {
          type: '학력증명서',
          status: '제출됨',
          submittedDate: '2024-01-20',
          reviewer: '이검토자'
        },
        {
          type: '재학증명서',
          status: '보완요청',
          submittedDate: '2024-01-18',
          reviewedDate: '2024-01-22',
          supplementReason: '서명이 불분명함',
          reviewer: '박검토자',
          documentImage: 'https://via.placeholder.com/300x200/FF9800/FFFFFF?text=재학증명서'
        }
      ]
    },
    {
      id: 'APP-2024-002',
      studentId: '2024002',
      name: '이영희',
      birthDate: '1996-07-22',
      email: 'lee@example.com',
      phone: '010-2345-6789',
      nationality: '대한민국',
      university: '연세대학교',
      degreeType: '교환',
      progressStatus: '심사중',
      paymentStatus: 'paid',
      paymentDate: '2024-01-18',
      createdAt: '2024-01-20',
      passportInfo: {
        passportNumber: 'M87654321',
        passportExpiry: '2029-08-15',
        passportIssueDate: '2019-08-15'
      },
      documents: [
        {
          type: '여권사본',
          status: '승인',
          submittedDate: '2024-01-20',
          reviewedDate: '2024-01-21',
          reviewer: '최검토자',
          documentImage: 'https://via.placeholder.com/300x200/4CAF50/FFFFFF?text=여권사본'
        },
        {
          type: '교환학생신청서',
          status: '제출대기',
          submittedDate: '2024-01-25'
        }
      ]
    },
    {
      id: 'APP-2024-003',
      studentId: '2024003',
      name: '박민수',
      birthDate: '1994-11-08',
      email: 'park@example.com',
      phone: '010-3456-7890',
      nationality: '대한민국',
      university: '고려대학교',
      degreeType: '한국어연수',
      progressStatus: '승인완료',
      paymentStatus: 'paid',
      paymentDate: '2024-01-22',
      createdAt: '2024-01-25',
      immigrationNumber: '2511_고려대학교_D-4_한국어연수_0001',
      passportInfo: {
        passportNumber: 'M11223344',
        passportExpiry: '2031-05-20',
        passportIssueDate: '2021-05-20'
      },
      documents: [
        {
          type: '여권사본',
          status: '승인',
          submittedDate: '2024-01-25',
          reviewedDate: '2024-01-26',
          reviewer: '정검토자',
          documentImage: 'https://via.placeholder.com/300x200/4CAF50/FFFFFF?text=여권사본'
        },
        {
          type: '한국어연수신청서',
          status: '승인',
          submittedDate: '2024-01-28',
          reviewedDate: '2024-01-30',
          reviewer: '정검토자',
          documentImage: 'https://via.placeholder.com/300x200/4CAF50/FFFFFF?text=한국어연수신청서'
        },
        {
          type: '학력증명서',
          status: '승인',
          submittedDate: '2024-01-30',
          reviewedDate: '2024-02-01',
          reviewer: '김관리자',
          documentImage: 'https://via.placeholder.com/300x200/4CAF50/FFFFFF?text=학력증명서'
        }
      ]
    },
    {
      id: 'APP-2024-004',
      studentId: '2024004',
      name: '최지영',
      birthDate: '1997-02-14',
      email: 'choi@example.com',
      phone: '010-4567-8901',
      nationality: '대한민국',
      university: '서울대학교',
      degreeType: '학위',
      progressStatus: '서류제출완료',
      paymentStatus: 'unpaid',
      createdAt: '2024-02-01',
      passportInfo: {
        passportNumber: 'M55667788',
        passportExpiry: '2032-03-10',
        passportIssueDate: '2022-03-10'
      },
      documents: [
        {
          type: '여권사본',
          status: '제출됨',
          submittedDate: '2024-02-01',
          reviewer: '이검토자',
          documentImage: 'https://via.placeholder.com/300x200/FF9800/FFFFFF?text=여권사본'
        },
        {
          type: '학력증명서',
          status: '제출대기',
          submittedDate: '2024-02-05'
        }
      ]
    },
    {
      id: 'APP-2024-005',
      studentId: '2024005',
      name: '정수진',
      birthDate: '1998-05-20',
      email: 'jung@example.com',
      phone: '010-5678-9012',
      nationality: '대한민국',
      university: '연세대학교',
      degreeType: '교환',
      progressStatus: '심사중',
      paymentStatus: 'unpaid',
      createdAt: '2024-02-05',
      passportInfo: {
        passportNumber: 'M99887766',
        passportExpiry: '2033-07-15',
        passportIssueDate: '2023-07-15'
      },
      documents: [
        {
          type: '여권사본',
          status: '제출됨',
          submittedDate: '2024-02-05',
          reviewer: '박검토자',
          documentImage: 'https://via.placeholder.com/300x200/FF9800/FFFFFF?text=여권사본'
        }
      ]
    },
    {
      id: 'APP-2024-006',
      studentId: '2024006',
      name: '한동민',
      birthDate: '1999-09-12',
      email: 'han@example.com',
      phone: '010-6789-0123',
      nationality: '대한민국',
      university: '고려대학교',
      degreeType: '한국어연수',
      progressStatus: '승인완료',
      paymentStatus: 'paid',
      paymentDate: '2024-02-08',
      createdAt: '2024-02-10',
      passportInfo: {
        passportNumber: 'M44332211',
        passportExpiry: '2034-11-30',
        passportIssueDate: '2024-11-30'
      },
      documents: [
        {
          type: '여권사본',
          status: '승인',
          submittedDate: '2024-02-10',
          reviewedDate: '2024-02-11',
          reviewer: '최검토자',
          documentImage: 'https://via.placeholder.com/300x200/4CAF50/FFFFFF?text=여권사본'
        },
        {
          type: '한국어연수신청서',
          status: '승인',
          submittedDate: '2024-02-12',
          reviewedDate: '2024-02-14',
          reviewer: '김관리자',
          documentImage: 'https://via.placeholder.com/300x200/4CAF50/FFFFFF?text=한국어연수신청서'
        }
      ]
    }
  ];

  const columns = [
    {
      title: 'Application ID',
      dataIndex: 'id',
      key: 'id',
      width: 120,
      render: (text: string) => (
        <Button 
          type="link" 
          onClick={() => handleApplicationIdClick(text)}
          style={{ padding: 0, height: 'auto' }}
        >
          {text}
        </Button>
      )
    },
    {
      title: '이름',
      dataIndex: 'name',
      key: 'name',
      width: 100,
    },
    {
      title: '이메일',
      dataIndex: 'email',
      key: 'email',
      width: 200,
    },
    {
      title: '학번',
      dataIndex: 'studentId',
      key: 'studentId',
      width: 100,
    },
    {
      title: '진행상황',
      dataIndex: 'progressStatus',
      key: 'progressStatus',
      width: 120,
      render: (status: string, record: User) => {
        // 기존 값 → 새로운 값 매핑 함수
        const mapOldStatusToNew = (oldStatus: string): string => {
          const statusMap: Record<string, string> = {
            '서류 검토 중': '서류 검토',
            '보완 요청 중': '서류 검토',
            '서류 준비 완료': '출력 대기',
            '출입국 제출 대기': '출력 완료',
            '출입국 접수 완료': '출입국 접수',
            '보완 서류 요청': '서류 검토',
            '지문등록 안내': '지문등록 안내',
            '외국인등록증 발급 대기': '지문등록 완료',
            '외국인등록증 발급': '외국인등록증 발급',
            '외국인등록증 배포': '외국인등록증 발급',
            '절차 모두 완료': '절차 모두 완료',
          };
          
          return statusMap[oldStatus] || oldStatus;
        };
        
        // 진행상황 표시 텍스트 (서류 상태와 무관하게 진행상황 고유값만 매핑)
        const displayStatus = mapOldStatusToNew(status);
        
        // 색상 매핑 (진행상황 고유값에만 의존)
        let color = '#bfbfbf'; // 기본 회색
        if (displayStatus === '절차 모두 완료') color = '#9254de'; // 보라색
        else if (displayStatus === '외국인등록증 발급') color = '#2c5aa0'; // 짙은 남색
        else if (displayStatus === '지문등록 완료') color = '#1890ff'; // 파란색
        else if (displayStatus === '지문등록 안내') color = '#91d5ff'; // 하늘색
        else if (displayStatus === '출입국 접수') color = '#eb2f96'; // 핑크색
        else if (displayStatus === '출력 완료') color = '#52c41a'; // 초록색
        else if (displayStatus === '출력 대기') color = '#faad14'; // 노란색
        else if (displayStatus === '서류 검토') color = '#bfbfbf'; // 회색
        
        // 보완 요청이 있는 경우 클릭 가능
        const hasSupplement = record.documents?.some(doc => doc.status === '보완요청');
        if (hasSupplement && displayStatus === '서류 검토') {
          return (
            <Tag 
              color={color} 
              style={{ cursor: 'pointer' }}
              onClick={() => handleProgressStatusClick(record)}
              icon={<ExclamationCircleOutlined />}
            >
              {displayStatus}
            </Tag>
          );
        }
        
        return <Tag color={color}>{displayStatus}</Tag>;
      },
    },
    // 서류 상태별 개별 컬럼
    {
      title: '보완 요청',
      key: 'supplementDocs',
      width: 120,
      align: 'center' as const,
      render: (_: any, record: User) => {
        if (!record.documents || record.documents.length === 0) {
          return <Text type="secondary">-</Text>;
        }
        
        const supplementDocs = record.documents.filter(doc => doc.status === '보완요청');
        const count = supplementDocs.length;
        
        if (count === 0) {
          return <Text type="secondary">-</Text>;
        }
        
        const createDropdownMenu = () => {
          return {
            items: supplementDocs.map((doc, idx) => ({
              key: idx,
              label: doc.type,
              onClick: () => {
                setSelectedUserForSupplement(record);
                setSupplementModalVisible(true);
              }
            }))
          };
        };
        
        return (
          <Dropdown 
            menu={createDropdownMenu()}
            trigger={['click']}
          >
            <Button
              type="text"
              size="small"
              danger
              style={{
                borderRadius: '9999px',
                border: '1px solid #ff4d4f',
                backgroundColor: '#fff1f0',
                color: '#ff4d4f',
                fontSize: '12px',
                fontWeight: 600,
                height: 'auto',
                padding: '2px 10px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer'
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (count === 1 && supplementDocs[0]) {
                  setSelectedUserForSupplement(record);
                  setSupplementModalVisible(true);
                }
              }}
            >
              <span>{count}</span>
              <DownOutlined style={{ fontSize: '12px' }} />
            </Button>
          </Dropdown>
        );
      },
    },
    {
      title: '검토중',
      key: 'reviewDocs',
      width: 120,
      align: 'center' as const,
      render: (_: any, record: User) => {
        if (!record.documents || record.documents.length === 0) {
          return <Text type="secondary">-</Text>;
        }
        
        const reviewDocs = record.documents.filter(doc => doc.status === '제출됨');
        const count = reviewDocs.length;
        
        if (count === 0) {
          return <Text type="secondary">-</Text>;
        }
        
        const createDropdownMenu = () => {
          return {
            items: reviewDocs.map((doc, idx) => ({
              key: idx,
              label: doc.type
            }))
          };
        };
        
        return (
          <Dropdown 
            menu={createDropdownMenu()}
            trigger={['click']}
          >
            <Button
              type="text"
              size="small"
              style={{
                borderRadius: '9999px',
                border: '1px solid #1890ff',
                backgroundColor: '#e6f7ff',
                color: '#1890ff',
                fontSize: '12px',
                fontWeight: 600,
                height: 'auto',
                padding: '2px 10px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer'
              }}
            >
              <span>{count}</span>
              <DownOutlined style={{ fontSize: '12px' }} />
            </Button>
          </Dropdown>
        );
      },
    },
    {
      title: '승인',
      key: 'approvedDocs',
      width: 120,
      align: 'center' as const,
      render: (_: any, record: User) => {
        if (!record.documents || record.documents.length === 0) {
          return <Text type="secondary">-</Text>;
        }
        
        const approvedDocs = record.documents.filter(doc => doc.status === '승인');
        const count = approvedDocs.length;
        
        if (count === 0) {
          return <Text type="secondary">-</Text>;
        }
        
        const createDropdownMenu = () => {
          return {
            items: approvedDocs.map((doc, idx) => ({
              key: idx,
              label: doc.type
            }))
          };
        };
        
        return (
          <Dropdown 
            menu={createDropdownMenu()}
            trigger={['click']}
          >
            <Button
              type="text"
              size="small"
              style={{
                borderRadius: '9999px',
                border: '1px solid #52c41a',
                backgroundColor: '#f6ffed',
                color: '#52c41a',
                fontSize: '12px',
                fontWeight: 600,
                height: 'auto',
                padding: '2px 10px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer'
              }}
            >
              <span>{count}</span>
              <DownOutlined style={{ fontSize: '12px' }} />
            </Button>
          </Dropdown>
        );
      },
    },
    {
      title: '제출 대기',
      key: 'waitingDocs',
      width: 120,
      align: 'center' as const,
      render: (_: any, record: User) => {
        if (!record.documents || record.documents.length === 0) {
          return <Text type="secondary">-</Text>;
        }
        
        // 학교 제공 서류 목록
        const schoolProvidedDocs = ['재학증명서', '등록금납입증명서', 'GKS 증명서'];
        
        // 모든 제출 대기 서류 분류
        const allWaitingDocs = record.documents.filter(doc => doc.status === '제출대기');
        const uploadPendingDocs = allWaitingDocs.filter(doc => schoolProvidedDocs.includes(doc.type));
        const userWaitingDocs = allWaitingDocs.filter(doc => !schoolProvidedDocs.includes(doc.type));
        
        const uploadCount = uploadPendingDocs.length;
        const userCount = userWaitingDocs.length;
        const totalCount = uploadCount + userCount;
        
        // 모든 제출 대기 서류가 없는 경우
        if (totalCount === 0) {
          return <Text type="secondary">-</Text>;
        }
        
        // 통합 드롭다운 메뉴 생성
        const createDropdownMenu = () => {
          const items: any[] = [];
          
          if (uploadPendingDocs.length > 0) {
            items.push({
              key: 'upload-header',
              label: (
                <div style={{ fontWeight: 600, color: '#fa8c16', marginBottom: '4px' }}>
                  업로드 대기 (학교 제공)
                </div>
              ),
              disabled: true,
            });
            uploadPendingDocs.forEach((doc, idx) => {
              items.push({
                key: `upload-${idx}`,
                label: doc.type,
              });
            });
          }
          
          if (userWaitingDocs.length > 0) {
            if (uploadPendingDocs.length > 0) {
              items.push({ type: 'divider' });
            }
            items.push({
              key: 'user-header',
              label: (
                <div style={{ fontWeight: 600, color: '#595959', marginBottom: '4px' }}>
                  제출 대기 (사용자)
                </div>
              ),
              disabled: true,
            });
            userWaitingDocs.forEach((doc, idx) => {
              items.push({
                key: `user-${idx}`,
                label: doc.type,
              });
            });
          }
          
          return { items };
        };
        
        // 배지 색상 결정
        // 학교 제공 서류만 있으면 주황색, 사용자 제출 서류만 있으면 회색, 둘 다 있으면 회색(기본)
        let badgeColor = '#595959';
        let badgeBorderColor = '#d9d9d9';
        let badgeBgColor = '#fafafa';
        
        if (uploadCount > 0 && userCount === 0) {
          // 학교 제공 서류만 있는 경우
          badgeColor = '#fa8c16';
          badgeBorderColor = '#fa8c16';
          badgeBgColor = '#fff7e6';
        } else if (uploadCount === 0 && userCount > 0) {
          // 사용자 제출 서류만 있는 경우
          badgeColor = '#595959';
          badgeBorderColor = '#d9d9d9';
          badgeBgColor = '#fafafa';
        } else {
          // 둘 다 있는 경우 - 회색으로 통일
          badgeColor = '#595959';
          badgeBorderColor = '#d9d9d9';
          badgeBgColor = '#fafafa';
        }
        
        return (
          <Dropdown 
            menu={createDropdownMenu()}
            trigger={['click']}
          >
            <Button
              type="text"
              size="small"
              style={{
                borderRadius: '9999px',
                border: `1px solid ${badgeBorderColor}`,
                backgroundColor: badgeBgColor,
                color: badgeColor,
                fontSize: '12px',
                fontWeight: 600,
                height: 'auto',
                padding: '2px 10px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer'
              }}
            >
              <span>{totalCount}</span>
              <DownOutlined style={{ fontSize: '12px' }} />
            </Button>
          </Dropdown>
        );
      },
    },
    {
      title: '차수',
      dataIndex: 'round',
      key: 'round',
      width: 70,
      align: 'center' as const,
      render: (round: string) => {
        if (round === '1') {
          return <Text>1차</Text>;
        } else if (round === '2') {
          return <Text>2차</Text>;
        } else if (round === 'invalid') {
          return <Text type="secondary">-</Text>;
        }
        return <Text>1차</Text>;
      },
    },
    {
      title: '대학교',
      dataIndex: 'university',
      key: 'university',
      width: 120,
    },
    {
      title: '학위구분',
      dataIndex: 'degreeType',
      key: 'degreeType',
      width: 100,
      render: (degreeType: string) => {
        let color = '#1890ff'; // 파랑
        if (degreeType === '교환') color = '#52c41a'; // 초록
        else if (degreeType === '한국어연수') color = '#fa8c16'; // 주황
        
        return <Text style={{ color, fontWeight: 500 }}>{degreeType}</Text>;
      },
    },
    {
      title: '연번',
      dataIndex: 'immigrationNumber',
      key: 'immigrationNumber',
      width: 200,
      render: (number: string) => {
        if (!number) return <Text type="secondary">-</Text>;
        
        return (
          <Text style={{ fontSize: '12px', fontFamily: 'monospace' }}>{number}</Text>
        );
      },
    },
    {
      title: '결제 여부',
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      width: 100,
      align: 'center' as const,
      render: (status: string) => {
        if (status === 'paid') {
          return <CheckCircleOutlined style={{ fontSize: '20px', color: '#52c41a' }} />;
        }
        return <CloseCircleOutlined style={{ fontSize: '20px', color: '#d9d9d9' }} />;
      }
    },
    {
      title: '관납료 납부 여부',
      key: 'receiptStatus',
      width: 120,
      align: 'center' as const,
      render: (_: any, record: User) => {
        if (record.receiptNumber) {
          return <CheckCircleOutlined style={{ fontSize: '20px', color: '#52c41a' }} />;
        }
        return <CloseCircleOutlined style={{ fontSize: '20px', color: '#d9d9d9' }} />;
      }
    },
    {
      title: '비고',
      key: 'remarks',
      width: 100,
      align: 'center' as const,
      render: (_: any, record: User) => {
        if (!record.remarks) {
          return <Text type="secondary">-</Text>;
        }
        
        return (
          <Button 
            type="link" 
            size="small"
            onClick={() => {
              setSelectedUserForRemarks(record);
              setRemarksModalVisible(true);
            }}
          >
            보기
          </Button>
        );
      }
    },
  ];

  const handleSearch = (value: string) => {
    setSearchText(value);
    applyFilters(value, form.getFieldsValue());
  };

  const handleFilterChange = () => {
    applyFilters(searchText, form.getFieldsValue());
  };

  const applyFilters = (searchValue: string, filterValues: any) => {
    let filtered = [...users];

    // 검색 필터 (선택된 필드 기반)
    if (searchValue) {
      filtered = filtered.filter(user => {
        const lowerSearch = searchValue.toLowerCase();
        
        switch(searchField) {
          case 'id':
            return user.id.toLowerCase().includes(lowerSearch);
          case 'name':
            return user.name.toLowerCase().includes(lowerSearch);
          case 'studentId':
            return user.studentId.toLowerCase().includes(lowerSearch);
          case 'birthDate':
            return user.birthDate.includes(searchValue);
          case 'email':
            return user.email.toLowerCase().includes(lowerSearch);
          default:
            return true;
        }
      });
    }

    // 대학교 필터 (multi select)
    if (filterValues.universities && filterValues.universities.length > 0) {
      filtered = filtered.filter(user => filterValues.universities.includes(user.university));
    }

    // 학위구분 필터 (multi select)
    if (filterValues.degreeTypes && filterValues.degreeTypes.length > 0) {
      filtered = filtered.filter(user => filterValues.degreeTypes.includes(user.degreeType));
    }

    // 진행상태 필터 (multi select)
    if (filterValues.progressStatuses && filterValues.progressStatuses.length > 0) {
      filtered = filtered.filter(user => filterValues.progressStatuses.includes(user.progressStatus));
    }

    // 차수 필터 (multi select)
    if (filterValues.rounds && filterValues.rounds.length > 0) {
      filtered = filtered.filter(user => filterValues.rounds.includes(user.round));
    }

    // 결제완료 체크박스
    if (filterValues.isPaid) {
      filtered = filtered.filter(user => user.paymentStatus === 'paid');
    }

    // 출입국 연번 체크박스
    if (filterValues.hasImmigrationNumber) {
      filtered = filtered.filter(user => user.immigrationNumber);
    }

    // 관납료 체크박스
    if (filterValues.hasReceipt) {
      filtered = filtered.filter(user => user.receiptNumber);
    }

    setDisplayUsers(filtered);
  };

  const handleApplicationIdClick = (userId: string) => {
    navigate(`/user-management/${userId}`);
  };

  const handleProgressStatusClick = (user: User) => {
    if (user.progressStatus === '보완 요청 중' || user.progressStatus === '보완 서류 요청') {
      setSelectedUserForSupplement(user);
      setSupplementModalVisible(true);
    }
  };

  const handleExcelDownload = () => {
    // 현재 표시된 사용자 데이터를 Excel로 변환
    const excelData = displayUsers.map(user => {
      let roundText = '-';
      if (user.round === '1') roundText = '1차';
      else if (user.round === '2') roundText = '2차';
      
      return {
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
        '결제 여부': user.paymentStatus === 'paid' ? 'TRUE' : 'FALSE',
        '관납료 일련번호': user.serialNumber || '-',
        '관납료 영수번호': user.receiptNumber || '-',
        '여권번호': user.passportInfo?.passportNumber || '-',
        '생년월일': user.birthDate,
      };
    });

    // 워크시트 생성
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    
    // 컬럼 너비 설정
    worksheet['!cols'] = [
      { wch: 15 },  // Application ID
      { wch: 12 },  // 이름
      { wch: 25 },  // 이메일
      { wch: 10 },  // 학번
      { wch: 10 },  // 국적
      { wch: 18 },  // 진행상황
      { wch: 6 },   // 차수
      { wch: 12 },  // 대학교
      { wch: 12 },  // 학위구분
      { wch: 35 },  // 출입국 연번
      { wch: 10 },  // 결제여부
      { wch: 18 },  // 관납료 일련번호
      { wch: 18 },  // 관납료 영수번호
      { wch: 15 },  // 여권번호
      { wch: 12 },  // 생년월일
    ];

    // 워크북 생성
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '사용자 목록');

    // 파일 다운로드
    const fileName = `사용자목록_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);

    message.success(`${displayUsers.length}명의 사용자 데이터가 다운로드되었습니다.`);
  };

  const degreeTypes = ['학위', '교환', '한국어연수'];
  const progressStatuses = [
    '서류 검토 중',
    '보완 요청 중',
    '서류 준비 완료',
    '출입국 제출 대기',
    '출입국 접수 완료',
    '보완 서류 요청',
    '지문등록 안내',
    '외국인등록증 발급 대기',
    '외국인등록증 발급',
    '외국인등록증 배포',
    '절차 모두 완료'
  ];
  const universities = ['서울대학교', '연세대학교', '고려대학교', '성균관대학교', '한양대학교'];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <Spin size="large" tip="사용자 데이터를 불러오는 중..." />
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <Title level={2}>신규 서비스 신청자 관리</Title>
      </div>


      {/* 검색 영역 */}
      <Card size="small" style={{ marginBottom: '16px' }}>
        <Input.Group compact style={{ display: 'flex' }}>
          <Select
            value={searchField}
            onChange={setSearchField}
            size="large"
            style={{ width: '180px' }}
          >
            <Option value="id">Application ID</Option>
            <Option value="name">이름</Option>
            <Option value="studentId">학번</Option>
            <Option value="birthDate">생년월일</Option>
            <Option value="email">이메일</Option>
          </Select>
          <Search
            placeholder={
              searchField === 'id'
                ? 'Application ID로 검색'
                : searchField === 'name'
                ? '이름으로 검색'
                : searchField === 'studentId'
                ? '학번으로 검색'
                : searchField === 'birthDate'
                ? '생년월일로 검색 (YYYY-MM-DD)'
                : '이메일로 검색'
            }
            allowClear
            onSearch={handleSearch}
            size="large"
            style={{ flex: 1 }}
            prefix={<SearchOutlined />}
          />
        </Input.Group>
      </Card>

      {/* 필터 영역 */}
      <Card size="small" style={{ marginBottom: '24px' }}>
        <Form form={form} layout="vertical" onValuesChange={handleFilterChange}>
          {/* Multi-Select 필터 그룹 */}
          <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item name="universities" label="대학교" style={{ margin: 0 }}>
                <Select 
                  mode="multiple"
                  placeholder="전체" 
                  allowClear 
                  style={{ width: '100%' }}
                  maxTagCount="responsive"
                >
                  {universities.map(uni => (
                    <Option key={uni} value={uni}>{uni}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Form.Item name="degreeTypes" label="학위구분" style={{ margin: 0 }}>
                <Select 
                  mode="multiple"
                  placeholder="전체" 
                  allowClear 
                  style={{ width: '100%' }}
                  maxTagCount="responsive"
                >
                  {degreeTypes.map(degree => (
                    <Option key={degree} value={degree}>{degree}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item name="progressStatuses" label="진행상태" style={{ margin: 0 }}>
                <Select 
                  mode="multiple"
                  placeholder="전체" 
                  allowClear 
                  style={{ width: '100%' }}
                  maxTagCount="responsive"
                >
                  {progressStatuses.map(status => (
                    <Option key={status} value={status}>{status}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={4}>
              <Form.Item name="rounds" label="차수" style={{ margin: 0 }}>
                <Select 
                  mode="multiple"
                  placeholder="전체" 
                  allowClear 
                  style={{ width: '100%' }}
                  maxTagCount="responsive"
                >
                  <Option value="1">1차</Option>
                  <Option value="2">2차</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {/* 체크박스 필터 그룹 */}
          <Row gutter={[16, 16]} align="middle">
            <Col flex="auto">
              <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                <Form.Item name="isPaid" valuePropName="checked" style={{ margin: 0 }}>
                  <Checkbox>결제완료</Checkbox>
                </Form.Item>
                <Form.Item name="hasImmigrationNumber" valuePropName="checked" style={{ margin: 0 }}>
                  <Checkbox>출입국 연번 부여</Checkbox>
                </Form.Item>
                <Form.Item name="hasReceipt" valuePropName="checked" style={{ margin: 0 }}>
                  <Checkbox>관납료 납부</Checkbox>
                </Form.Item>
              </div>
            </Col>
            <Col>
              <Button 
                icon={<FilterOutlined />} 
                onClick={() => {
                  form.resetFields();
                  setSearchText('');
                  setSearchField('선택');
                  setDisplayUsers(users);
                }}
              >
                필터 초기화
              </Button>
            </Col>
          </Row>
        </Form>
      </Card>

      {/* 사용자 목록 */}
      <Card 
        size="small"
        extra={
          <Button 
            type="primary" 
            icon={<DownloadOutlined />}
            onClick={handleExcelDownload}
            disabled={displayUsers.length === 0}
          >
            Excel 다운로드 권한 정의가 필요합니다 ({displayUsers.length}명)
          </Button>
        }
      >
        <div style={{ marginBottom: '16px' }}>
          <Text strong>총 {displayUsers.length}명의 신청자</Text>
        </div>
        <Table
          columns={columns}
          dataSource={displayUsers}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} / 총 ${total}개`,
          }}
          scroll={{ x: 2080, y: 600 }}
        />
      </Card>

      {/* 보완 요청 상세 모달 */}
      <Modal
        title={
          <span>
            <ExclamationCircleOutlined style={{ color: '#ff4d4f', marginRight: '8px' }} />
            보완 요청 서류 상세
          </span>
        }
        open={supplementModalVisible}
        onCancel={() => setSupplementModalVisible(false)}
        footer={[
          <Button key="close" type="primary" onClick={() => setSupplementModalVisible(false)}>
            확인
          </Button>
        ]}
        width={700}
      >
        {selectedUserForSupplement && (
          <div>
            <div style={{ marginBottom: '16px' }}>
              <Text strong>사용자: </Text>
              <Text>{selectedUserForSupplement.name} ({selectedUserForSupplement.id})</Text>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <Text strong>이메일: </Text>
              <Text>{selectedUserForSupplement.email}</Text>
            </div>
            
            <Card size="small" style={{ marginTop: '16px' }}>
              <Title level={5} style={{ marginBottom: '16px' }}>보완이 필요한 서류</Title>
              
              {selectedUserForSupplement.documents.filter(doc => doc.status === '보완요청').length > 0 ? (
                <div>
                  {selectedUserForSupplement.documents
                    .filter(doc => doc.status === '보완요청')
                    .map((doc, index) => (
                      <Card 
                        key={index} 
                        size="small" 
                        style={{ marginBottom: '16px', border: '1px solid #ffccc7' }}
                      >
                        <Row gutter={[16, 16]}>
                          <Col span={10}>
                            <div style={{ textAlign: 'center' }}>
                              {doc.documentImage ? (
                                <img 
                                  src={doc.documentImage} 
                                  alt={doc.type}
                                  style={{ 
                                    maxWidth: '100%', 
                                    maxHeight: '250px',
                                    borderRadius: '4px',
                                    border: '2px solid #ff4d4f'
                                  }}
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                  }}
                                />
                              ) : (
                                <div style={{
                                  width: '100%',
                                  height: '250px',
                                  border: '2px dashed #ff4d4f',
                                  borderRadius: '4px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  background: '#fff1f0',
                                  color: '#ff4d4f'
                                }}>
                                  <div style={{ textAlign: 'center' }}>
                                    <ExclamationCircleOutlined style={{ fontSize: '48px', marginBottom: '8px' }} />
                                    <div>서류 이미지 없음</div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </Col>
                          <Col span={14}>
                            <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                              <div style={{ marginBottom: '12px' }}>
                                <Text strong style={{ fontSize: '16px' }}>{doc.type}</Text>
                              </div>
                              
                              <div style={{ flex: 1 }}>
                                <Row gutter={[0, 8]}>
                                  <Col span={24}>
                                    <Text type="secondary">제출일: </Text>
                                    <Text>{doc.submittedDate}</Text>
                                  </Col>
                                  <Col span={24}>
                                    <Text type="secondary">검토일: </Text>
                                    <Text>{doc.reviewedDate}</Text>
                                  </Col>
                                  <Col span={24}>
                                    <Text type="secondary">검토자: </Text>
                                    <Text>{doc.reviewer}</Text>
                                  </Col>
                                </Row>
                              </div>
                              
                              <div style={{ 
                                marginTop: '16px', 
                                padding: '12px', 
                                background: '#fff1f0',
                                borderRadius: '4px',
                                border: '1px solid #ffccc7'
                              }}>
                                <Text strong type="danger">보완 사유:</Text>
                                <div style={{ marginTop: '8px' }}>
                                  <Text type="danger">{doc.supplementReason}</Text>
                                </div>
                              </div>
                            </div>
                          </Col>
                        </Row>
                      </Card>
                    ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '20px', color: '#8c8c8c' }}>
                  보완이 필요한 서류가 없습니다.
                </div>
              )}
            </Card>

            <Card size="small" style={{ marginTop: '16px', background: '#fff7e6', border: '1px solid #ffd591' }}>
              <Text type="warning">
                <ExclamationCircleOutlined style={{ marginRight: '8px' }} />
                제출되지 않은 서류도 이 모달에서 보여줘야 할지에 대한 정의가 필요합니다.
              </Text>
            </Card>
          </div>
        )}
      </Modal>

      {/* 비고 상세 모달 */}
      <Modal
        title={
          selectedUserForRemarks && (
            <div>
              <Text strong>{selectedUserForRemarks.name}</Text>
              <Text type="secondary" style={{ marginLeft: '8px', fontSize: '13px' }}>
                ({selectedUserForRemarks.id})
              </Text>
            </div>
          )
        }
        open={remarksModalVisible}
        onCancel={() => setRemarksModalVisible(false)}
        footer={[
          <Button key="close" type="primary" onClick={() => setRemarksModalVisible(false)}>
            확인
          </Button>
        ]}
        width={600}
      >
        {selectedUserForRemarks && (
          <div>

            <div style={{ 
              padding: '16px',
              background: '#fafafa',
              borderRadius: '4px',
              border: '1px solid #d9d9d9',
              minHeight: '120px',
              whiteSpace: 'pre-wrap',
              lineHeight: '1.6'
            }}>
              <Text strong style={{ display: 'block', marginBottom: '8px' }}>비고 내용</Text>
              <Text>{selectedUserForRemarks.remarks || '비고가 없습니다.'}</Text>
            </div>

            <div style={{ 
              marginTop: '16px',
              padding: '12px',
              background: '#e6f7ff',
              borderRadius: '4px',
              border: '1px solid #91d5ff'
            }}>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                💡 비고 수정은 사용자 상세 페이지에서 가능합니다.
              </Text>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default UserListPage;