import React, { useState } from 'react';
import { Card, Input, Button, Row, Col, Typography, Select, Form, Table, Space, Tag, Tabs, message } from 'antd';
import { SearchOutlined, EditOutlined, UserOutlined, HomeOutlined, FilterOutlined } from '@ant-design/icons';
import PassportInfoSection from '../components/PassportInfoSection';
import AddressInfoSection from '../components/AddressInfoSection';

const { Title, Text } = Typography;
const { Option } = Select;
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
  address: string;
  phone: string;
  visaStatus: 'success' | 'failed' | 'pending';
  passportReviewed: boolean;
}

const DataInputPage: React.FC = () => {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>('passport');
  const [form] = Form.useForm();

  // 샘플 데이터
  const sampleUsers: User[] = [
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
      address: '서울시 강남구 테헤란로 123',
      phone: '010-1234-5678',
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
      address: '서울시 서초구 서초대로 456',
      phone: '010-2345-6789',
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
      address: '서울시 송파구 올림픽로 789',
      phone: '010-3456-7890',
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
      address: '서울시 마포구 홍대입구역 1번출구',
      phone: '010-4567-8901',
      visaStatus: 'failed',
      passportReviewed: false
    }
  ];

  const [users, setUsers] = useState<User[]>(sampleUsers);
  const [filteredUsers, setFilteredUsers] = useState<User[]>(() => {
    // 기본적으로 사증 조회 실패하고 여권 정보 미검토인 사용자들만 표시
    return sampleUsers.filter(user => user.visaStatus === 'failed' && !user.passportReviewed);
  });

  const columns = [
    {
      title: '학번',
      dataIndex: 'studentId',
      key: 'studentId',
    },
    {
      title: '이름',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '생년월일',
      dataIndex: 'birthDate',
      key: 'birthDate',
    },
    {
      title: '이메일',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '사증 발급 상태',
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

  const handleSave = () => {
    form.validateFields().then((values) => {
      if (selectedUser) {
        const updatedUsers = users.map(user => 
          user.id === selectedUser.id ? { ...user, ...values } : user
        );
        setUsers(updatedUsers);
        setFilteredUsers(updatedUsers);
        message.success('정보가 성공적으로 저장되었습니다.');
      }
    }).catch(() => {
      message.error('입력 정보를 확인해주세요.');
    });
  };

  const handleSearch = (value: string) => {
    if (!value) {
      // 검색어가 없으면 기본 필터 적용 (사증 실패 + 여권 미검토)
      setFilteredUsers(users.filter(user => user.visaStatus === 'failed' && !user.passportReviewed));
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
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <Title level={2}>데이터 입력</Title>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Search
            placeholder="학번, 이름, 생년월일, 이메일로 검색"
            allowClear
            onSearch={handleSearch}
            style={{ width: 300 }}
            prefix={<SearchOutlined />}
          />
          <Button icon={<FilterOutlined />}>
            고급 필터
          </Button>
        </div>
      </div>

      <Row gutter={[24, 24]}>
        {/* 사용자 목록 */}
        <Col xs={24} lg={12}>
          <Card title="사용자 목록" size="small">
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

        {/* 데이터 수정 영역 */}
        <Col xs={24} lg={12}>
          <Card 
            title={selectedUser ? `${selectedUser.name} 정보 수정` : '사용자를 선택하세요'} 
            size="small"
            extra={selectedUser && (
              <Button type="primary" onClick={handleSave}>
                저장
              </Button>
            )}
          >
            {selectedUser ? (
              <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                items={[
                  {
                    key: 'passport',
                    label: (
                      <span>
                        <UserOutlined />
                        여권 정보
                      </span>
                    ),
                    children: <PassportInfoSection user={selectedUser} form={form} />,
                  },
                  {
                    key: 'address',
                    label: (
                      <span>
                        <HomeOutlined />
                        주소 정보
                      </span>
                    ),
                    children: <AddressInfoSection user={selectedUser} form={form} />,
                  },
                ]}
              />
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

export default DataInputPage;
