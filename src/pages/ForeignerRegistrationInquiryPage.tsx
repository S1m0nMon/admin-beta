import React, { useState, useEffect } from 'react';
import { Card, Button, Typography, Table, Tag, Select, Row, Col, Form, Spin, message, Space } from 'antd';
import { SearchOutlined, CheckCircleOutlined, UserOutlined } from '@ant-design/icons';
import Papa from 'papaparse';

const { Title, Text } = Typography;
const { Option } = Select;

interface User {
  id: string;
  name: string;
  birthDate: string;
  gender: string;
  foreignerRegistrationNumber: string;
  inquiryCount: number;
  university: string;
  degreeType: string;
  round: string;
  progressStatus: string;
  inquirySuccess: boolean;
}

const ForeignerRegistrationInquiryPage: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState<boolean>(true);
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);

  // CSV 로드
  useEffect(() => {
    setLoading(true);
    fetch('/sample-users.csv')
      .then(response => response.text())
      .then(csvText => {
        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const parsedUsers = (results.data as any[])
              // 출입국 제출 완료 이상인 사용자만 필터링
              .filter((row: any) => {
                const status = row.progressStatus;
                return status === '출입국 접수 완료' || 
                       status === '지문등록 안내' || 
                       status === '외국인등록증 발급' ||
                       status === '외국인등록증 배포' ||
                       status === '절차 모두 완료';
              })
              .map(row => ({
                id: row.id,
                name: row.name,
                birthDate: row.birthDate || '',
                gender: row.gender || '-',
                foreignerRegistrationNumber: row.foreignerRegistrationNumber || '-',
                inquiryCount: parseInt(row.inquiryCount || '0', 10),
                university: row.university,
                degreeType: row.degreeType,
                round: row.round,
                progressStatus: row.progressStatus,
                inquirySuccess: row.inquirySuccess === 'true' || row.inquirySuccess === true
              }));
            setUsers(parsedUsers);
            setFilteredUsers(parsedUsers);
            setLoading(false);
          },
          error: () => setLoading(false)
        });
      })
      .catch(() => setLoading(false));
  }, []);

  // 필터 적용
  const handleFilterChange = () => {
    const filterValues = form.getFieldsValue();
    
    let filtered = [...users];

    // 대학교 필터
    if (filterValues.university) {
      filtered = filtered.filter(user => user.university === filterValues.university);
    }

    // 학위구분 필터
    if (filterValues.degreeType) {
      filtered = filtered.filter(user => user.degreeType === filterValues.degreeType);
    }

    // 차수 필터
    if (filterValues.round) {
      filtered = filtered.filter(user => user.round === filterValues.round);
    }

    setFilteredUsers(filtered);
  };

  // 필터 초기화
  const handleResetFilter = () => {
    form.resetFields();
    setFilteredUsers(users);
  };

  // 외국인등록번호 조회
  const handleInquiry = (user: User) => {
    // TODO: 실제 조회 API 호출
    const updatedUsers = users.map(u => 
      u.id === user.id 
        ? { ...u, inquiryCount: u.inquiryCount + 1, inquirySuccess: true }
        : u
    );
    setUsers(updatedUsers);
    
    // 필터 재적용
    handleFilterChange();
    
    message.success(`${user.name}의 외국인등록번호를 조회했습니다.`);
  };

  // 일괄 조회
  const handleBatchInquiry = () => {
    const updatedUsers = users.map(u => 
      filteredUsers.some(fu => fu.id === u.id)
        ? { ...u, inquiryCount: u.inquiryCount + 1, inquirySuccess: true }
        : u
    );
    setUsers(updatedUsers);
    
    // 필터 재적용
    handleFilterChange();
    
    message.success(`선택된 ${filteredUsers.length}명의 외국인등록번호를 일괄 조회했습니다.`);
  };

  const columns = [
    {
      title: '이름',
      dataIndex: 'name',
      key: 'name',
      width: 120,
      render: (text: string) => (
        <Space>
          <UserOutlined />
          <Text strong>{text}</Text>
        </Space>
      ),
    },
    {
      title: '생년월일',
      dataIndex: 'birthDate',
      key: 'birthDate',
      width: 120,
    },
    {
      title: '성별',
      dataIndex: 'gender',
      key: 'gender',
      width: 80,
      align: 'center' as const,
      render: (gender: string) => (
        <Text>{gender}</Text>
      ),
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
    },
    {
      title: '차수',
      dataIndex: 'round',
      key: 'round',
      width: 80,
      align: 'center' as const,
      render: (round: string) => (
        <Text>{round ? `${round}차` : '-'}</Text>
      ),
    },
    {
      title: '외국인등록번호',
      dataIndex: 'foreignerRegistrationNumber',
      key: 'foreignerRegistrationNumber',
      width: 150,
      render: (text: string) => text || <Text type="secondary">-</Text>
    },
    {
      title: '조회 횟수',
      dataIndex: 'inquiryCount',
      key: 'inquiryCount',
      width: 100,
      align: 'center' as const,
      render: (count: number) => (
        <Text>{count}회</Text>
      ),
    },
    {
      title: '조회 성공',
      dataIndex: 'inquirySuccess',
      key: 'inquirySuccess',
      width: 100,
      align: 'center' as const,
      render: (success: boolean) => (
        <Tag color={success ? 'green' : 'default'}>
          {success ? '성공' : '미조회'}
        </Tag>
      ),
    },
    {
      title: '액션',
      key: 'action',
      width: 100,
      fixed: 'right' as const,
      render: (_: any, record: User) => (
        <Button 
          size="small"
          icon={<SearchOutlined />}
          onClick={() => handleInquiry(record)}
        >
          조회
        </Button>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <Spin size="large" tip="사용자 데이터를 불러오는 중..." />
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>외국인등록번호 조회</Title>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '8px' }}>
          <Text type="secondary">
            출입국 제출이 완료된 학생들의 외국인등록번호를 조회할 수 있습니다.
          </Text>
          <Space>
            <Tag color="blue">전체 대상: {users.length}명</Tag>
            <Tag color="green">조회 성공: {users.filter(u => u.inquirySuccess).length}명</Tag>
          </Space>
        </div>
      </div>

      {/* 필터 및 일괄 조회 섹션 */}
      <Card size="small" style={{ marginBottom: '16px' }}>
        <Form 
          form={form} 
          layout="inline"
          onValuesChange={handleFilterChange}
        >
          <Row gutter={[16, 16]} style={{ width: '100%' }}>
            <Col xs={24} sm={6} md={5}>
              <Form.Item name="university" style={{ margin: 0 }}>
                <Select 
                  placeholder="대학교" 
                  allowClear 
                  style={{ width: '100%' }}
                >
                  <Option value="서울대학교">서울대학교</Option>
                  <Option value="연세대학교">연세대학교</Option>
                  <Option value="고려대학교">고려대학교</Option>
                  <Option value="성균관대학교">성균관대학교</Option>
                  <Option value="한양대학교">한양대학교</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={6} md={5}>
              <Form.Item name="degreeType" style={{ margin: 0 }}>
                <Select 
                  placeholder="학위구분" 
                  allowClear
                  style={{ width: '100%' }}
                >
                  <Option value="학위">학위</Option>
                  <Option value="교환">교환</Option>
                  <Option value="한국어연수">한국어연수</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={6} md={5}>
              <Form.Item name="round" style={{ margin: 0 }}>
                <Select 
                  placeholder="차수" 
                  allowClear
                  style={{ width: '100%' }}
                >
                  <Option value="1">1차</Option>
                  <Option value="2">2차</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={6} md={4}>
              <Button 
                onClick={handleResetFilter}
                style={{ width: '100%' }}
              >
                필터 초기화
              </Button>
            </Col>
            <Col xs={24} sm={12} md={5}>
              <Button 
                type="primary"
                icon={<SearchOutlined />}
                onClick={handleBatchInquiry}
                style={{ width: '100%' }}
                disabled={filteredUsers.length === 0}
              >
                일괄 조회 ({filteredUsers.length}명)
              </Button>
            </Col>
          </Row>
        </Form>
      </Card>

      {/* 사용자 목록 */}
      <Card 
        size="small"
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircleOutlined style={{ color: '#52c41a' }} />
            <Text strong>조회 대상자 목록</Text>
            <Tag color="green">{filteredUsers.length}명</Tag>
          </div>
        }
      >
        <div style={{ marginBottom: '16px' }}>
          <Text type="secondary">
            출입국 제출이 완료된 사용자 목록입니다. 필터를 사용하여 특정 인원을 선택할 수 있습니다.
          </Text>
        </div>

        <Table
          dataSource={filteredUsers}
          columns={columns}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `총 ${total}명`,
          }}
          scroll={{ x: 1200 }}
        />

        <div style={{ 
          marginTop: '16px', 
          padding: '12px', 
          background: '#e6f7ff', 
          borderRadius: '4px',
          border: '1px solid #91d5ff'
        }}>
          <Text type="secondary">
            💡 <Text strong>조회 버튼:</Text> 외국인등록번호를 확인하고 조회 횟수가 자동으로 증가합니다.
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default ForeignerRegistrationInquiryPage;

