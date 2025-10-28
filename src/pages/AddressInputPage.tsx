import React, { useState, useEffect } from 'react';
import { Card, Input, Button, Row, Col, Typography, Form, Table, Space, Tag, message, Carousel, Spin } from 'antd';
import { SearchOutlined, EditOutlined, HomeOutlined } from '@ant-design/icons';
import Papa from 'papaparse';

const { Title, Text } = Typography;
const { Search } = Input;

interface User {
  id: string;
  studentId: string;
  name: string;
  birthDate: string;
  email: string;
  address: string;
  phone: string;
  visaStatus: 'success' | 'failed' | 'pending';
  addressReviewed: boolean;
  residenceDocumentSubmitted: boolean;
  residenceDocuments: string[];
}

const AddressInputPage: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [form] = Form.useForm();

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
            const parsedUsers = (results.data as any[]).map(row => ({
              id: row.id,
              studentId: row.studentId,
              name: row.name,
              birthDate: row.birthDate,
              email: row.email,
              address: '',
              phone: row.phone || '',
              visaStatus: 'pending' as const,
              addressReviewed: false,
              residenceDocumentSubmitted: true,
              residenceDocuments: []
            }));
            setUsers(parsedUsers);
            setFilteredUsers(parsedUsers.filter(u => u.residenceDocumentSubmitted && !u.addressReviewed));
            setLoading(false);
          },
          error: () => setLoading(false)
        });
      })
      .catch(() => setLoading(false));
  }, []);

  // 샘플 데이터 (더 이상 사용 안함)
  const _sampleUsers: User[] = [
    {
      id: '1',
      studentId: '2024001',
      name: '김철수',
      birthDate: '1995-03-15',
      email: 'kim@example.com',
      address: '서울시 강남구 테헤란로 123',
      phone: '010-1234-5678',
      visaStatus: 'failed',
      addressReviewed: false,
      residenceDocumentSubmitted: true,
      residenceDocuments: ['/거주지서류1.png', '/거주지서류2.png']
    },
    {
      id: '2',
      studentId: '2024002',
      name: '이영희',
      birthDate: '1996-07-22',
      email: 'lee@example.com',
      address: '서울시 서초구 서초대로 456',
      phone: '010-2345-6789',
      visaStatus: 'failed',
      addressReviewed: false,
      residenceDocumentSubmitted: true,
      residenceDocuments: ['/거주지서류3.png']
    },
    {
      id: '3',
      studentId: '2024003',
      name: '박민수',
      birthDate: '1994-11-08',
      email: 'park@example.com',
      address: '서울시 송파구 올림픽로 789',
      phone: '010-3456-7890',
      visaStatus: 'success',
      addressReviewed: true,
      residenceDocumentSubmitted: true,
      residenceDocuments: ['/거주지서류4.png', '/거주지서류5.png', '/거주지서류6.png']
    },
    {
      id: '4',
      studentId: '2024004',
      name: '최지영',
      birthDate: '1997-02-14',
      email: 'choi@example.com',
      address: '서울시 마포구 홍대입구역 1번출구',
      phone: '010-4567-8901',
      visaStatus: 'failed',
      addressReviewed: false,
      residenceDocumentSubmitted: true,
      residenceDocuments: ['/거주지서류7.png']
    },
    {
      id: '5',
      studentId: '2024005',
      name: '정수진',
      birthDate: '1998-05-20',
      email: 'jung@example.com',
      address: '서울시 영등포구 여의도동 100',
      phone: '010-5678-9012',
      visaStatus: 'success',
      addressReviewed: false,
      residenceDocumentSubmitted: true,
      residenceDocuments: ['/거주지서류8.png', '/거주지서류9.png']
    },
    {
      id: '6',
      studentId: '2024006',
      name: '한동민',
      birthDate: '1999-09-12',
      email: 'han@example.com',
      address: '서울시 종로구 청계천로 200',
      phone: '010-6789-0123',
      visaStatus: 'pending',
      addressReviewed: false,
      residenceDocumentSubmitted: false,
      residenceDocuments: []
    }
  ];

  const [users, setUsers] = useState<User[]>(sampleUsers);
  const [filteredUsers, setFilteredUsers] = useState<User[]>(() => {
    // 기본적으로 거주지 서류가 제출되고 주소 검토가 미완료인 사용자들만 표시
    return sampleUsers.filter(user => user.residenceDocumentSubmitted && !user.addressReviewed);
  });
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
      title: '거주지 서류',
      dataIndex: 'residenceDocumentSubmitted',
      key: 'residenceDocumentSubmitted',
      render: (submitted: boolean) => (
        <Tag color={submitted ? 'blue' : 'default'}>
          {submitted ? '제출완료' : '미제출'}
        </Tag>
      ),
    },
    {
      title: '주소 검토',
      dataIndex: 'addressReviewed',
      key: 'addressReviewed',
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
            disabled={!record.residenceDocumentSubmitted || record.addressReviewed}
          >
            {record.residenceDocumentSubmitted && !record.addressReviewed ? '선택' : '불가'}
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
        message.success('주소 정보가 성공적으로 저장되었습니다.');
      }
    }).catch(() => {
      message.error('입력 정보를 확인해주세요.');
    });
  };

  const handleSearch = (value: string) => {
    if (!value) {
      // 검색어가 없으면 기본 필터 적용 (거주지 서류 제출 + 주소 미검토)
      setFilteredUsers(users.filter(user => user.residenceDocumentSubmitted && !user.addressReviewed));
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
          <Title level={2}>주소 정보 입력</Title>
          {!isSearchMode && (
            <Text type="secondary" style={{ fontSize: '14px' }}>
              거주지 서류가 제출되고 주소 정보가 미검토인 학생들을 표시합니다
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
          <Card title={isSearchMode ? "검색 결과" : "주소 검토 대상"} size="small">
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

        {/* 주소 정보 수정 영역 */}
        <Col xs={24} lg={12}>
          <Card
            title={selectedUser ? `${selectedUser.name} 주소 정보 수정` : '사용자를 선택하세요'}
            size="small"
            extra={selectedUser && (
              <Button type="primary" onClick={handleSave}>
                저장
              </Button>
            )}
          >
            {selectedUser ? (
              <div>
                {/* 거주지 서류 영역 */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                  <div style={{
                    width: '100%',
                    height: '400px',
                    border: '2px dashed #d9d9d9',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#fafafa',
                    overflow: 'hidden',
                    position: 'relative'
                  }}>
                    {selectedUser.residenceDocuments && selectedUser.residenceDocuments.length > 0 ? (
                      <Carousel
                        style={{ width: '100%', height: '100%' }}
                        dots={true}
                        autoplay={false}
                      >
                        {selectedUser.residenceDocuments.map((doc, index) => (
                          <div key={index} style={{ 
                            height: '400px', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            background: '#fff'
                          }}>
                            <img
                              src={doc}
                              alt={`거주지 서류 ${index + 1}`}
                              style={{
                                maxWidth: '100%',
                                maxHeight: '100%',
                                objectFit: 'contain',
                                borderRadius: '4px'
                              }}
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                const parent = target.parentElement;
                                if (parent) {
                                  parent.innerHTML = `
                                    <div style="text-align: center; color: #8c8c8c;">
                                      <HomeOutlined style="font-size: 64px; margin-bottom: 12px;" />
                                      <div style="font-size: 16px; font-weight: bold;">거주지 서류 ${index + 1}</div>
                                      <div style="font-size: 14px;">이미지를 불러올 수 없습니다</div>
                                    </div>
                                  `;
                                }
                              }}
                            />
                          </div>
                        ))}
                      </Carousel>
                    ) : (
                      <div style={{ textAlign: 'center', color: '#8c8c8c' }}>
                        <HomeOutlined style={{ fontSize: '64px', marginBottom: '12px' }} />
                        <div style={{ fontSize: '16px', fontWeight: 'bold' }}>거주지 서류</div>
                        <div style={{ fontSize: '14px' }}>제출된 서류가 없습니다</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 주소 정보 입력 폼 */}
                <Form form={form} layout="vertical">
                  <Form.Item
                    name="address"
                    label="주소"
                    rules={[{ required: true, message: '주소를 입력해주세요' }]}
                  >
                    <Input.TextArea rows={4} placeholder="상세 주소를 입력하세요" />
                  </Form.Item>
                </Form>
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '40px',
                color: '#8c8c8c'
              }}>
                <HomeOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                <div>사용자 목록에서 수정할 사용자를 선택하세요</div>
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AddressInputPage;
