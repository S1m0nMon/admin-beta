import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Row, Col, Typography, Tag, Button, Divider, Tabs, Timeline, Space, Empty, Select, Modal, Form, Input, message, Table } from 'antd';
import { ArrowLeftOutlined, UserOutlined, BookOutlined, HistoryOutlined, FileTextOutlined, AppstoreOutlined, EditOutlined } from '@ant-design/icons';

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
  paymentStatus: 'paid' | 'unpaid' | 'pending';
  paymentDate?: string;
  createdAt: string;
  foreignerRegistrationNumber?: string;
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
  const [isEditModalVisible, setIsEditModalVisible] = useState<boolean>(false);
  const [selectedDocumentType, setSelectedDocumentType] = useState<string>('전체');
  const [form] = Form.useForm();

  // 샘플 데이터 (실제로는 API에서 가져와야 함)
  const sampleUsers: User[] = [
    {
      id: 'APP-2024-001',
      studentId: '2024001',
      name: '김철수',
      birthDate: '1995-03-15',
      email: 'kim@example.com',
      phone: '010-1234-5678',
      nationality: '대한민국',
      foreignerRegistrationNumber: '950315-1234567',
      university: '서울대학교',
      degreeType: '학위',
      progressStatus: '서류제출완료',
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
      ],
      serviceHistory: [
        {
          serviceName: '신규 외국인등록증 발급',
          requestDate: '2024-01-10',
          status: '진행중',
          progress: '서류 검토 중'
        },
        {
          serviceName: '은행 계좌 개설',
          requestDate: '2024-01-08',
          status: '완료',
          progress: '신청 완료'
        },
        {
          serviceName: '모바일',
          requestDate: '2024-01-05',
          status: '완료',
          progress: '개통 완료'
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
      foreignerRegistrationNumber: '960722-2345678',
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
      ],
      serviceHistory: [
        {
          serviceName: '체류기간 연장',
          requestDate: '2024-01-15',
          status: '진행중',
          progress: '출입국 접수 대기'
        },
        {
          serviceName: '모바일',
          requestDate: '2024-01-12',
          status: '완료',
          progress: '개통 완료'
        }
      ]
    }
  ];

  useEffect(() => {
    // 실제로는 API 호출로 사용자 정보를 가져와야 함
    const foundUser = sampleUsers.find(u => u.id === userId);
    setUser(foundUser || null);
    if (foundUser) {
      form.setFieldsValue({
        name: foundUser.name,
        phone: foundUser.phone,
        email: foundUser.email,
        foreignerRegistrationNumber: foundUser.foreignerRegistrationNumber,
        university: foundUser.university,
        studentId: foundUser.studentId,
      });
    }
  }, [userId]);

  const handleEditClick = () => {
    setIsEditModalVisible(true);
  };

  const handleEditSave = async () => {
    try {
      const values = await form.validateFields();
      // 실제로는 API 호출로 사용자 정보를 업데이트해야 함
      if (user) {
        const updatedUser = {
          ...user,
          ...values,
        };
        setUser(updatedUser);
        message.success('사용자 정보가 성공적으로 수정되었습니다.');
        setIsEditModalVisible(false);
      }
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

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

  const getStatusColor = (status: string) => {
    if (status === '승인') return 'green';
    if (status === '검토중') return 'orange';
    if (status === '보완') return 'red';
    return 'default';
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* 헤더 */}
      <div style={{ marginBottom: '24px' }}>
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => navigate('/user-management')}
          style={{ marginBottom: '16px' }}
        >
          목록으로 돌아가기
        </Button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Title level={2} style={{ marginBottom: '4px' }}>{user.name} 상세 정보</Title>
            <Text type="secondary">Application ID: {user.id}</Text>
          </div>
          <Button 
            type="primary" 
            icon={<EditOutlined />}
            onClick={handleEditClick}
          >
            정보 수정하기
          </Button>
        </div>
      </div>

      {/* 사용자 정보 섹션 */}
      <Card 
        title={
          <span>
            <UserOutlined style={{ marginRight: '8px' }} />
            사용자 정보
          </span>
        }
        size="small" 
        style={{ marginBottom: '16px' }}
      >
        <Row gutter={[24, 16]}>
          <Col span={8}>
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <div><Text strong>이름:</Text> {user.name}</div>
              <div><Text strong>전화번호:</Text> {user.phone}</div>
              <div><Text strong>이메일:</Text> {user.email}</div>
            </Space>
          </Col>
          <Col span={8}>
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <div><Text strong>여권번호:</Text> {user.passportInfo?.passportNumber || '-'}</div>
              <div><Text strong>외국인등록번호:</Text> {user.foreignerRegistrationNumber || '-'}</div>
              <div><Text strong>생년월일:</Text> {user.birthDate}</div>
            </Space>
          </Col>
          <Col span={8}>
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <div><Text strong>국적:</Text> {user.nationality}</div>
              <div><Text strong>가입일:</Text> {user.createdAt}</div>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 학적 정보 섹션 */}
      <Card 
        title={
          <span>
            <BookOutlined style={{ marginRight: '8px' }} />
            학적 정보
          </span>
        }
        size="small" 
        style={{ marginBottom: '16px' }}
      >
        <Row gutter={[24, 16]}>
          <Col span={8}>
            <div><Text strong>대학교:</Text> {user.university}</div>
          </Col>
          <Col span={8}>
            <div><Text strong>학번:</Text> {user.studentId}</div>
          </Col>
          <Col span={8}>
            <div>
              <Text strong>학위구분:</Text>{' '}
              <Tag color={
                user.degreeType === '학위' ? 'blue' :
                user.degreeType === '교환' ? 'green' : 'orange'
              }>
                {user.degreeType}
              </Tag>
            </div>
          </Col>
        </Row>
        <Divider style={{ margin: '16px 0' }} />
        <Row gutter={[24, 16]}>
          <Col span={8}>
            <div>
              <Text strong>진행상태:</Text>{' '}
              <Tag color={
                user.progressStatus === '승인완료' ? 'green' :
                user.progressStatus === '심사중' ? 'orange' : 'blue'
              }>
                {user.progressStatus}
              </Tag>
            </div>
          </Col>
          <Col span={8}>
            <div>
              <Text strong>결제상태:</Text>{' '}
              <Tag color={
                user.paymentStatus === 'paid' ? 'green' :
                user.paymentStatus === 'unpaid' ? 'red' : 'orange'
              }>
                {user.paymentStatus === 'paid' ? '결제완료' :
                 user.paymentStatus === 'unpaid' ? '미결제' : '결제대기'}
              </Tag>
            </div>
          </Col>
          {user.paymentDate && (
            <Col span={8}>
              <div><Text strong>결제일:</Text> {user.paymentDate}</div>
            </Col>
          )}
        </Row>
      </Card>

      {/* 히스토리 섹션 */}
      <Card 
        title={
          <span>
            <HistoryOutlined style={{ marginRight: '8px' }} />
            히스토리
          </span>
        }
        size="small"
      >
        <Tabs
          items={[
            {
              key: 'service',
              label: (
                <span>
                  <AppstoreOutlined />
                  서비스 신청 내역
                </span>
              ),
              children: (
                <div>
                  {user.serviceHistory && user.serviceHistory.length > 0 ? (
                    <Table
                      dataSource={user.serviceHistory}
                      pagination={false}
                      rowKey={(record, index) => `${record.serviceName}-${index}`}
                      columns={[
                        {
                          title: '서비스명',
                          dataIndex: 'serviceName',
                          key: 'serviceName',
                          width: 200,
                          render: (text: string) => <Text strong>{text}</Text>
                        },
                        {
                          title: '신청일',
                          dataIndex: 'requestDate',
                          key: 'requestDate',
                          width: 120,
                        },
                        {
                          title: '진행 상황',
                          dataIndex: 'progress',
                          key: 'progress',
                          width: 150,
                        },
                        {
                          title: '상태',
                          dataIndex: 'status',
                          key: 'status',
                          width: 100,
                          render: (status: string) => (
                            <Tag color={status === '완료' ? 'green' : status === '진행중' ? 'blue' : 'orange'}>
                              {status}
                            </Tag>
                          ),
                        },
                      ]}
                    />
                  ) : (
                    <Empty description="서비스 신청 내역이 없습니다" />
                  )}
                </div>
              ),
            },
            {
              key: 'documents',
              label: (
                <span>
                  <FileTextOutlined />
                  서류 현황
                </span>
              ),
              children: (
                <div>
                  <Row gutter={[16, 16]}>
                    {user.documents.map((doc, index) => (
                      <Col span={12} key={index}>
                        <Card size="small">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <Text strong>{doc.type}</Text>
                            <Tag color={getStatusColor(doc.status)}>
                              {doc.status}
                            </Tag>
                          </div>
                          
                          {doc.documentImage && (
                            <div style={{ marginBottom: '8px', textAlign: 'center' }}>
                              <img 
                                src={doc.documentImage} 
                                alt={doc.type}
                                style={{ 
                                  maxWidth: '100%', 
                                  maxHeight: '150px', 
                                  borderRadius: '4px',
                                  border: '1px solid #d9d9d9'
                                }}
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                }}
                              />
                            </div>
                          )}
                          
                          <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
                            <div>제출일: {doc.submittedDate}</div>
                            {doc.reviewedDate && <div>검토일: {doc.reviewedDate}</div>}
                            {doc.reviewer && <div>검토자: {doc.reviewer}</div>}
                          </div>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </div>
              ),
            },
            {
              key: 'review-history',
              label: (
                <span>
                  <HistoryOutlined />
                  서류 검토 이력
                </span>
              ),
              children: (
                <div>
                  <div style={{ marginBottom: '16px' }}>
                    <Text strong>서류 유형 선택: </Text>
                    <Select
                      value={selectedDocumentType}
                      onChange={setSelectedDocumentType}
                      style={{ width: 200, marginLeft: '8px' }}
                    >
                      <Option value="전체">전체 서류</Option>
                      {Array.from(new Set(user.documents.map(doc => doc.type))).map(type => (
                        <Option key={type} value={type}>{type}</Option>
                      ))}
                    </Select>
                  </div>
                  
                  <Timeline>
                    {(selectedDocumentType === '전체' 
                      ? user.documents 
                      : user.documents.filter(doc => doc.type === selectedDocumentType)
                    )
                      .sort((a, b) => new Date(b.submittedDate).getTime() - new Date(a.submittedDate).getTime())
                      .map((doc, index) => (
                        <Timeline.Item
                          key={index}
                          color={getStatusColor(doc.status)}
                        >
                          <div>
                            <Text strong>{doc.type}</Text>
                            <Tag 
                              color={getStatusColor(doc.status)}
                              style={{ marginLeft: '8px' }}
                            >
                              {doc.status}
                            </Tag>
                          </div>
                          
                          {doc.documentImage && (
                            <div style={{ margin: '8px 0', textAlign: 'center' }}>
                              <img 
                                src={doc.documentImage} 
                                alt={doc.type}
                                style={{ 
                                  maxWidth: '200px', 
                                  maxHeight: '120px', 
                                  borderRadius: '4px',
                                  border: '1px solid #d9d9d9'
                                }}
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                }}
                              />
                            </div>
                          )}
                          
                          <div style={{ fontSize: '12px', color: '#8c8c8c', marginTop: '4px' }}>
                            <div>제출일: {doc.submittedDate}</div>
                            {doc.reviewedDate && <div>검토일: {doc.reviewedDate}</div>}
                            {doc.reviewer && <div>검토자: {doc.reviewer}</div>}
                            {doc.status === '승인' && doc.reviewedDate && (
                              <div style={{ color: '#52c41a', fontWeight: 'bold', marginTop: '4px' }}>
                                ✓ {doc.reviewedDate}에 승인됨
                              </div>
                            )}
                            {doc.supplementReason && (
                              <div style={{ marginTop: '4px' }}>
                                <div style={{ color: '#ff4d4f', fontWeight: 'bold' }}>
                                  보완 요청: {doc.supplementReason}
                                </div>
                                {doc.reviewedDate && (
                                  <div style={{ color: '#ff4d4f' }}>
                                    보완 요청일: {doc.reviewedDate}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </Timeline.Item>
                      ))}
                  </Timeline>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* 정보 수정 모달 */}
      <Modal
        title="사용자 정보 수정"
        open={isEditModalVisible}
        onCancel={() => setIsEditModalVisible(false)}
        onOk={handleEditSave}
        okText="저장"
        cancelText="취소"
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Divider orientation="left">기본 정보</Divider>
          <Row gutter={[16, 0]}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="이름"
                rules={[{ required: true, message: '이름을 입력해주세요' }]}
              >
                <Input placeholder="이름" />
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
                name="foreignerRegistrationNumber"
                label="외국인등록번호"
              >
                <Input placeholder="외국인등록번호" />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">학적 정보</Divider>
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
        </Form>
      </Modal>
    </div>
  );
};

export default UserDetailPage;
