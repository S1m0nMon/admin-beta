import React, { useState, useEffect } from 'react';
import { Card, Input, Button, Row, Col, Typography, Form, Table, Space, Tag, message, Spin } from 'antd';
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
  residenceDocumentApproved: boolean;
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
            // 샘플 이미지 URL - 실제 서류 이미지 시뮬레이션
            const sampleDocuments: { [key: string]: string[] } = {
              '202501': [
                'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&h=1000&fit=crop',
                'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=1000&fit=crop',
              ],
              '202503': [
                'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=1000&fit=crop',
              ],
              '202504': [
                'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&h=1000&fit=crop',
                'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=1000&fit=crop',
                'https://images.unsplash.com/photo-1576086213369-75a639d0b902?w=800&h=1000&fit=crop',
              ],
              '202505': [
                'https://images.unsplash.com/photo-1576086213369-75a639d0b902?w=800&h=1000&fit=crop',
                'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&h=1000&fit=crop',
              ],
              '202506': [
                'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=1000&fit=crop',
                'https://images.unsplash.com/photo-1576086213369-75a639d0b902?w=800&h=1000&fit=crop',
                'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&h=1000&fit=crop',
                'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=1000&fit=crop',
              ],
              '202508': [
                'https://images.unsplash.com/photo-1576086213369-75a639d0b902?w=800&h=1000&fit=crop',
              ],
              '202509': [
                'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&h=1000&fit=crop',
                'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=1000&fit=crop',
                'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=1000&fit=crop',
              ],
            };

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
              residenceDocumentApproved: row.residenceDocumentApproved === 'true' || row.residenceDocumentApproved === true,
              residenceDocuments: sampleDocuments[row.id] || []
            }));
            setUsers(parsedUsers);
            setFilteredUsers(parsedUsers.filter(u => u.residenceDocumentApproved && !u.addressReviewed));
            setLoading(false);
          },
          error: () => setLoading(false)
        });
      })
      .catch(() => setLoading(false));
  }, []);

  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [isSearchMode, setIsSearchMode] = useState<boolean>(false);
  const [searchValue, setSearchValue] = useState<string>('');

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
      dataIndex: 'residenceDocumentApproved',
      key: 'residenceDocumentApproved',
      render: (approved: boolean) => (
        <Tag color={approved ? 'green' : 'default'}>
          {approved ? '승인' : '미승인'}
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
            disabled={!record.residenceDocumentApproved || record.addressReviewed}
          >
            {record.residenceDocumentApproved && !record.addressReviewed ? '선택' : '불가'}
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
          user.id === selectedUser.id ? { ...user, ...values, addressReviewed: true } : user
        );
        setUsers(updatedUsers);
        // 필터링 조건 재적용 (거주지 서류 승인 + 주소 미검토)
        if (!isSearchMode) {
          setFilteredUsers(updatedUsers.filter(u => u.residenceDocumentApproved && !u.addressReviewed));
        } else {
          // 검색 모드일 때는 검색 결과만 업데이트
          if (searchValue) {
            const filtered = updatedUsers.filter(user =>
              user.residenceDocumentApproved &&
              (user.studentId.includes(searchValue) ||
              user.name.includes(searchValue) ||
              user.birthDate.includes(searchValue) ||
              user.email.includes(searchValue))
            );
            setFilteredUsers(filtered);
          } else {
            setFilteredUsers(updatedUsers.filter(u => u.residenceDocumentApproved && !u.addressReviewed));
          }
        }
        message.success('주소 정보가 성공적으로 저장되었습니다.');
      }
    }).catch(() => {
      message.error('입력 정보를 확인해주세요.');
    });
  };

  const handleSearch = (value: string) => {
    setSearchValue(value);
    if (!value) {
      // 검색어가 없으면 기본 필터 적용 (거주지 서류 승인 + 주소 미검토)
      setFilteredUsers(users.filter(user => user.residenceDocumentApproved && !user.addressReviewed));
      setIsSearchMode(false);
      return;
    }

    // 검색어가 있으면 거주지 서류가 승인된 사용자에서만 검색
    const filtered = users.filter(user =>
      user.residenceDocumentApproved &&
      (user.studentId.includes(value) ||
      user.name.includes(value) ||
      user.birthDate.includes(value) ||
      user.email.includes(value))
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
              거주지 서류가 승인되었고, 주소 정보가 미완료인 학생들을 표시합니다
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
          <Card title={isSearchMode ? "검색 결과" : "주소 입력 리스트"} size="small">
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
                <div style={{ marginBottom: '32px' }}>
                  <div style={{
                    width: '100%',
                    height: '600px',
                    border: '2px dashed #d9d9d9',
                    borderRadius: '8px',
                    background: '#fafafa',
                    overflow: 'auto',
                    position: 'relative'
                  }}>
                    {selectedUser.residenceDocuments && selectedUser.residenceDocuments.length > 0 ? (
                      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {selectedUser.residenceDocuments.map((doc, index) => (
                          <div key={index} style={{
                            background: '#fff',
                            padding: '12px',
                            borderRadius: '8px',
                            border: '1px solid #e8e8e8',
                            textAlign: 'center'
                          }}>
                            <div style={{ 
                              marginBottom: '8px', 
                              fontSize: '14px', 
                              fontWeight: 'bold',
                              color: '#595959'
                            }}>
                              거주지 서류 {index + 1} / {selectedUser.residenceDocuments.length}
                            </div>
                            <img
                              src={doc}
                              alt={`거주지 서류 ${index + 1}`}
                              style={{
                                width: '100%',
                                maxHeight: '400px',
                                objectFit: 'contain',
                                borderRadius: '4px',
                                border: '1px solid #f0f0f0'
                              }}
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                const parent = target.parentElement;
                                if (parent) {
                                  parent.innerHTML = `
                                    <div style="text-align: center; color: #8c8c8c; padding: 40px;">
                                      <HomeOutlined style="font-size: 48px; margin-bottom: 12px;" />
                                      <div style="font-size: 16px; font-weight: bold;">거주지 서류 ${index + 1}</div>
                                      <div style="font-size: 14px;">이미지를 불러올 수 없습니다</div>
                                    </div>
                                  `;
                                }
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center', color: '#8c8c8c', padding: '40px' }}>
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
