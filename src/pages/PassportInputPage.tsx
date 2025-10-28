import React, { useState, useEffect } from 'react';
import { Card, Input, Button, Row, Col, Typography, Form, Table, Space, Tag, message, Tooltip, Spin } from 'antd';
import { SearchOutlined, UserOutlined, EditOutlined, FileSearchOutlined, CalendarOutlined } from '@ant-design/icons';
import Papa from 'papaparse';

const { Title, Text } = Typography;
const { Search } = Input;

interface User {
  id: string;
  studentId: string;
  name: string;
  birthDate: string;
  email: string;
  passportNumber: string;
  passportExpiry: string;
  passportIssueDate: string;
  lastName: string;
  firstName: string;
  nationality: string;
  visaStatus: 'success' | 'failed' | 'pending';
  passportReviewed: boolean;
}

const PassportInputPage: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [form] = Form.useForm();

  // CSV에서 데이터 로드
  useEffect(() => {
    setLoading(true);
    fetch('/sample-users.csv')
      .then(response => response.text())
      .then(csvText => {
        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const parsedUsers = (results.data as any[]).map(row => ({
              id: row.id,
              studentId: row.studentId,
              name: row.name,
              birthDate: row.birthDate,
              email: row.email,
              passportNumber: row.passportNumber || '',
              passportExpiry: '',
              passportIssueDate: '',
              lastName: row.name?.split(' ')[0] || '',
              firstName: row.name?.split(' ').slice(1).join(' ') || '',
              nationality: row.nationality || '대한민국',
              visaStatus: (row.visaStatus || 'pending') as 'success' | 'failed' | 'pending',
              passportReviewed: row.passportReviewed === 'true'
            }));
            setUsers(parsedUsers);
            setFilteredUsers(parsedUsers.filter(u => u.visaStatus === 'failed' && !u.passportReviewed));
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
  }, []);

  // 샘플 데이터 (더 이상 사용 안함)
  const _sampleUsers: User[] = [
    {
      id: '1',
      studentId: '2024001',
      name: '김철수',
      birthDate: '1995-03-15',
      email: 'kim@example.com',
      passportNumber: 'M12345678',
      passportExpiry: '2030-12-31',
      passportIssueDate: '2020-12-31',
      lastName: '김',
      firstName: '철수',
      nationality: '대한민국',
      visaStatus: 'failed',
      passportReviewed: false
    },
    {
      id: '2',
      studentId: '2024002',
      name: '이영희',
      birthDate: '1996-07-22',
      email: 'lee@example.com',
      passportNumber: 'M87654321',
      passportExpiry: '2029-08-15',
      passportIssueDate: '2019-08-15',
      lastName: '이',
      firstName: '영희',
      nationality: '대한민국',
      visaStatus: 'failed',
      passportReviewed: false
    },
    {
      id: '3',
      studentId: '2024003',
      name: '박민수',
      birthDate: '1994-11-08',
      email: 'park@example.com',
      passportNumber: 'M11223344',
      passportExpiry: '2031-05-20',
      passportIssueDate: '2021-05-20',
      lastName: '박',
      firstName: '민수',
      nationality: '대한민국',
      visaStatus: 'success',
      passportReviewed: true
    },
    {
      id: '4',
      studentId: '2024004',
      name: '최지영',
      birthDate: '1997-02-14',
      email: 'choi@example.com',
      passportNumber: 'M55667788',
      passportExpiry: '2032-03-10',
      passportIssueDate: '2022-03-10',
      lastName: '최',
      firstName: '지영',
      nationality: '대한민국',
      visaStatus: 'failed',
      passportReviewed: false
    }
  ];

  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [isSearchMode, setIsSearchMode] = useState<boolean>(false);

  const columns = [
    {
      title: '이름',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '이메일',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '사증 상태',
      dataIndex: 'visaStatus',
      key: 'visaStatus',
      render: (status: string) => (
        <Tag color={status === 'success' ? 'green' : status === 'failed' ? 'red' : 'orange'}>
          {status === 'success' ? '성공' : status === 'failed' ? '실패' : '대기중'}
        </Tag>
      ),
    },
    {
      title: '여권 검토',
      dataIndex: 'passportReviewed',
      key: 'passportReviewed',
      render: (reviewed: boolean) => (
        <Tag color={reviewed ? 'green' : 'red'}>
          {reviewed ? '완료' : '미완료'}
        </Tag>
      ),
    },
    {
      title: '액션',
      key: 'action',
      render: (record: User) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleSelectUser(record)}
          >
            선택
          </Button>
        </Space>
      ),
    },
  ];

  const handleSelectUser = (user: User) => {
    setSelectedUser(user);
    form.setFieldsValue(user);
  };

  const handleVisaInquiry = () => {
    if (!selectedUser) {
      message.warning('사용자를 먼저 선택해주세요.');
      return;
    }
    message.info(`${selectedUser.name}의 사증 정보를 조회합니다...`);
    // TODO: 실제 사증 조회 API 호출
  };

  const handleStayExpiryInquiry = () => {
    if (!selectedUser) {
      message.warning('사용자를 먼저 선택해주세요.');
      return;
    }
    message.info(`${selectedUser.name}의 체류만료일을 조회합니다...`);
    // TODO: 실제 체류만료일 조회 API 호출
  };

  const handleSave = () => {
    form.validateFields().then((values) => {
      if (selectedUser) {
        const updatedUsers = users.map(user =>
          user.id === selectedUser.id ? { ...user, ...values } : user
        );
        setUsers(updatedUsers);
        setFilteredUsers(updatedUsers);
        message.success('여권 정보가 성공적으로 저장되었습니다.');
      }
    }).catch(() => {
      message.error('입력 정보를 확인해주세요.');
    });
  };

  const handleSearch = (value: string) => {
    if (!value) {
      // 검색어가 없으면 기본 필터 적용 (사증 실패 + 여권 미검토)
      setFilteredUsers(users.filter(user => user.visaStatus === 'failed' && !user.passportReviewed));
      setIsSearchMode(false);
      return;
    }

    // 검색어가 있으면 모든 사용자에서 검색
    const filtered = users.filter(user =>
      user.studentId.includes(value) ||
      user.name.includes(value) ||
      user.birthDate.includes(value) ||
      user.email.includes(value)
    );
    setFilteredUsers(filtered);
    setIsSearchMode(true);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <Spin size="large" tip="사용자 데이터를 불러오는 중..." />
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <Title level={2}>여권 정보 입력</Title>
          {!isSearchMode && (
            <Text type="secondary" style={{ fontSize: '14px' }}>
              사증 상태가 실패이고 여권 정보가 미검토인 학생들을 우선적으로 표시합니다
            </Text>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Search
            placeholder="학번, 이름, 생년월일, 이메일로 검색"
            allowClear
            onSearch={handleSearch}
            style={{ width: 300 }}
            prefix={<SearchOutlined />}
          />
        </div>
      </div>

      <Row gutter={[24, 24]}>
        {/* 사용자 목록 */}
        <Col xs={24} lg={12}>
          <Card title={isSearchMode ? "검색 결과" : "우선 검토 대상"} size="small">
            <Table
              columns={columns}
              dataSource={filteredUsers}
              rowKey="id"
              pagination={{
                pageSize: 8,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} / 총 ${total}개`,
              }}
              rowSelection={{
                type: 'radio',
                selectedRowKeys: selectedUser ? [selectedUser.id] : [],
                onSelect: (record) => handleSelectUser(record),
              }}
            />
          </Card>
        </Col>

        {/* 여권 정보 수정 영역 */}
        <Col xs={24} lg={12}>
          <Card
            title={selectedUser ? `${selectedUser.name} 여권 정보 수정` : '사용자를 선택하세요'}
            size="small"
            extra={selectedUser && (
              <Space>
                <Tooltip title="여권 정보를 기반으로 사증발급확인서를 조회합니다">
                  <Button 
                    icon={<FileSearchOutlined />}
                    onClick={handleVisaInquiry}
                  >
                    사증 조회
                  </Button>
                </Tooltip>
                <Tooltip title="여권 정보를 기반으로 체류만료일을 조회합니다">
                  <Button 
                    icon={<CalendarOutlined />}
                    onClick={handleStayExpiryInquiry}
                  >
                    체류만료일 조회
                  </Button>
                </Tooltip>
                <Button type="primary" onClick={handleSave}>
                  저장
                </Button>
              </Space>
            )}
          >
            {selectedUser ? (
              <div>
                <Row gutter={[24, 24]}>
                  <Col xs={24} md={10}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{
                        width: '100%',
                        height: '400px',
                        border: '2px dashed #d9d9d9',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: '#fafafa',
                        marginBottom: '16px',
                        overflow: 'hidden'
                      }}>
                        <div style={{ textAlign: 'center', color: '#8c8c8c' }}>
                          <UserOutlined style={{ fontSize: '64px', marginBottom: '12px' }} />
                          <div style={{ fontSize: '16px', fontWeight: 'bold' }}>여권 사본</div>
                          <div style={{ fontSize: '14px' }}>사용자가 제출한 여권 이미지</div>
                        </div>
                      </div>
                    </div>
                  </Col>
                  <Col xs={24} md={14}>
                    <Form form={form} layout="vertical">
                      <Form.Item
                        name="lastName"
                        label="성"
                        rules={[{ required: true, message: '성을 입력해주세요' }]}
                      >
                        <Input placeholder="성을 입력하세요" />
                      </Form.Item>
                      <Form.Item
                        name="firstName"
                        label="이름"
                        rules={[{ required: true, message: '이름을 입력해주세요' }]}
                      >
                        <Input placeholder="이름을 입력하세요" />
                      </Form.Item>
                      <Form.Item
                        name="passportNumber"
                        label="여권번호"
                        rules={[{ required: true, message: '여권번호를 입력해주세요' }]}
                      >
                        <Input placeholder="여권번호를 입력하세요" />
                      </Form.Item>
                      <Form.Item
                        name="birthDate"
                        label="생년월일"
                        rules={[{ required: true, message: '생년월일을 입력해주세요' }]}
                      >
                        <Input placeholder="YYYY-MM-DD" />
                      </Form.Item>
                      <Form.Item
                        name="passportExpiry"
                        label="여권만료일"
                        rules={[{ required: true, message: '여권만료일을 입력해주세요' }]}
                      >
                        <Input placeholder="YYYY-MM-DD" />
                      </Form.Item>
                      <Form.Item
                        name="passportIssueDate"
                        label="여권발급일"
                        rules={[{ required: true, message: '여권발급일을 입력해주세요' }]}
                      >
                        <Input placeholder="YYYY-MM-DD" />
                      </Form.Item>
                    </Form>
                  </Col>
                </Row>
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '40px',
                color: '#8c8c8c'
              }}>
                <UserOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                <div>사용자 목록에서 수정할 사용자를 선택하세요</div>
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default PassportInputPage;
