import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Button, Tag, Typography, Card, Input, Select, Row, Col, Form, Modal } from 'antd';
import { SearchOutlined, FilterOutlined, ExclamationCircleOutlined } from '@ant-design/icons';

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
  passportInfo?: {
    passportNumber: string;
    passportExpiry: string;
    passportIssueDate: string;
  };
  documents: {
    type: string;
    status: '검토대기중' | '검토중' | '승인' | '보완';
    submittedDate: string;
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
  const [supplementModalVisible, setSupplementModalVisible] = useState<boolean>(false);
  const [selectedUserForSupplement, setSelectedUserForSupplement] = useState<User | null>(null);

  // 샘플 데이터
  const sampleUsers: User[] = [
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
          status: '검토중',
          submittedDate: '2024-01-20',
          reviewer: '이검토자'
        },
        {
          type: '재학증명서',
          status: '보완',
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
          status: '검토대기중',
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
          status: '검토중',
          submittedDate: '2024-02-01',
          reviewer: '이검토자',
          documentImage: 'https://via.placeholder.com/300x200/FF9800/FFFFFF?text=여권사본'
        },
        {
          type: '학력증명서',
          status: '검토대기중',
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
          status: '검토중',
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

  const [users] = useState<User[]>(sampleUsers);
  const [displayUsers, setDisplayUsers] = useState<User[]>(sampleUsers);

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
        let color = 'default';
        if (status === '승인완료') color = 'green';
        else if (status === '심사중') color = 'orange';
        else if (status === '서류제출완료') color = 'blue';
        else if (status === '보완 요청') color = 'red';
        
        if (status === '보완 요청') {
          return (
            <Tag 
              color={color} 
              style={{ cursor: 'pointer' }}
              onClick={() => handleProgressStatusClick(record)}
              icon={<ExclamationCircleOutlined />}
            >
              {status}
            </Tag>
          );
        }
        
        return <Tag color={color}>{status}</Tag>;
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
      title: '출입국 연번',
      dataIndex: 'immigrationNumber',
      key: 'immigrationNumber',
      width: 200,
      render: (number: string) => number ? (
        <Text style={{ fontSize: '12px' }}>{number}</Text>
      ) : (
        <Text type="secondary">-</Text>
      ),
    },
    {
      title: '결제여부',
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      width: 100,
      render: (status: string) => {
        let color = '#8c8c8c';
        let text = '';
        if (status === 'paid') {
          color = '#52c41a'; // 초록
          text = '결제완료';
        } else if (status === 'unpaid') {
          color = '#ff4d4f'; // 빨강
          text = '미결제';
        }
        
        return <Text style={{ color, fontWeight: 500 }}>{text}</Text>;
      },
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

    // 검색 필터
    if (searchValue) {
      filtered = filtered.filter(user =>
        user.name.includes(searchValue) ||
        user.studentId.includes(searchValue) ||
        user.birthDate.includes(searchValue) ||
        user.email.includes(searchValue)
      );
    }

    // 대학교 필터
    if (filterValues.university) {
      filtered = filtered.filter(user => user.university === filterValues.university);
    }

    // 학위구분 필터
    if (filterValues.degreeType) {
      filtered = filtered.filter(user => user.degreeType === filterValues.degreeType);
    }

    // 진행상태 필터
    if (filterValues.progressStatus) {
      filtered = filtered.filter(user => user.progressStatus === filterValues.progressStatus);
    }

    // 결제여부 필터
    if (filterValues.paymentStatus) {
      filtered = filtered.filter(user => user.paymentStatus === filterValues.paymentStatus);
    }

    // 출입국 연번 부여 여부 필터
    if (filterValues.hasImmigrationNumber) {
      if (filterValues.hasImmigrationNumber === 'yes') {
        filtered = filtered.filter(user => user.immigrationNumber);
      } else if (filterValues.hasImmigrationNumber === 'no') {
        filtered = filtered.filter(user => !user.immigrationNumber);
      }
    }

    setDisplayUsers(filtered);
  };

  const handleApplicationIdClick = (userId: string) => {
    navigate(`/user-management/${userId}`);
  };

  const handleProgressStatusClick = (user: User) => {
    if (user.progressStatus === '보완 요청') {
      setSelectedUserForSupplement(user);
      setSupplementModalVisible(true);
    }
  };

  const degreeTypes = ['학위', '교환', '한국어연수'];
  const progressStatuses = ['서류제출완료', '심사중', '승인완료'];
  const universities = ['서울대학교', '연세대학교', '고려대학교'];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <Title level={2}>사용자 관리</Title>
        <Text type="secondary">사용자 정보 조회 및 관리</Text>
      </div>

      {/* 검색 및 필터 영역 */}
      <Card size="small" style={{ marginBottom: '24px' }}>
        <Form form={form} layout="inline" onValuesChange={handleFilterChange}>
          <Row gutter={[16, 16]} style={{ width: '100%' }}>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Search
                placeholder="이름, 학번, 생년월일, 이메일로 검색"
                allowClear
                onSearch={handleSearch}
                style={{ width: '100%' }}
                prefix={<SearchOutlined />}
              />
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Form.Item name="university" style={{ margin: 0, width: '100%' }}>
                <Select placeholder="대학교" allowClear style={{ width: '100%' }}>
                  {universities.map(uni => (
                    <Option key={uni} value={uni}>{uni}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={4}>
              <Form.Item name="degreeType" style={{ margin: 0, width: '100%' }}>
                <Select placeholder="학위구분" allowClear style={{ width: '100%' }}>
                  {degreeTypes.map(degree => (
                    <Option key={degree} value={degree}>{degree}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={4}>
              <Form.Item name="progressStatus" style={{ margin: 0, width: '100%' }}>
                <Select placeholder="진행상태" allowClear style={{ width: '100%' }}>
                  {progressStatuses.map(status => (
                    <Option key={status} value={status}>{status}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={4}>
              <Form.Item name="paymentStatus" style={{ margin: 0, width: '100%' }}>
                <Select placeholder="결제여부" allowClear style={{ width: '100%' }}>
                  <Option value="paid">결제완료</Option>
                  <Option value="unpaid">미결제</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={5}>
              <Form.Item name="hasImmigrationNumber" style={{ margin: 0, width: '100%' }}>
                <Select placeholder="출입국 연번" allowClear style={{ width: '100%' }}>
                  <Option value="yes">연번 부여됨</Option>
                  <Option value="no">연번 미부여</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={4}>
              <Button icon={<FilterOutlined />} onClick={() => form.resetFields()}>
                필터 초기화
              </Button>
            </Col>
          </Row>
        </Form>
      </Card>

      {/* 사용자 목록 */}
      <Card size="small">
        <div style={{ marginBottom: '16px' }}>
          <Text strong>총 {displayUsers.length}명의 사용자</Text>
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
          scroll={{ x: 1200 }}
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
              
              {selectedUserForSupplement.documents.filter(doc => doc.status === '보완').length > 0 ? (
                <div>
                  {selectedUserForSupplement.documents
                    .filter(doc => doc.status === '보완')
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
                위 서류에 대한 보완이 완료되면 진행상황이 자동으로 업데이트됩니다.
              </Text>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default UserListPage;