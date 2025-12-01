import React, { useState, useEffect } from 'react';
import { Typography, Card, Input, Button, Table, Space, Form, message, Row, Col } from 'antd';
import Papa from 'papaparse';

const { Title, Text } = Typography;
const { Search } = Input;
const { TextArea } = Input;

interface AddressUser {
  id: string;
  name: string;
  email: string;
}

const AddressInputPage: React.FC = () => {
  const [users, setUsers] = useState<AddressUser[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<AddressUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<AddressUser | null>(null);
  const [searchText, setSearchText] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [form] = Form.useForm();

  useEffect(() => {
    setLoading(true);
    fetch('/sample-users.csv')
      .then(response => response.text())
      .then(csvText => {
        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const parsedUsers = results.data.map((row: any) => ({
              id: row.id,
              name: row.name,
              email: row.email,
            })) as AddressUser[];
            setUsers(parsedUsers);
            setFilteredUsers(parsedUsers);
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

  const handleSearch = (value: string) => {
    setSearchText(value);
    if (!value) {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter(user =>
        user.email.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredUsers(filtered);
    }
  };

  const handleSelectUser = (user: AddressUser) => {
    setSelectedUser(user);
  };

  const handleSaveAddress = () => {
    if (selectedUser) {
      message.success(`${selectedUser.name}의 주소 정보가 저장되었습니다.`);
      form.resetFields();
    }
  };

  const columns = [
    {
      title: '이름',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '이메일',
      dataIndex: 'email',
      key: 'email',
      width: 250,
    },
    {
      title: '액션',
      key: 'action',
      width: 100,
      render: (_: any, record: AddressUser) => (
        <Button size="small" onClick={() => handleSelectUser(record)}>
          선택
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>주소 정보 입력</Title>

      <Row gutter={24}>
        <Col span={16}>
          <Card size="small" style={{ marginBottom: '16px' }}>
            <Search
              placeholder="이메일로 검색"
              onSearch={handleSearch}
              onChange={(e) => handleSearch(e.target.value)}
              style={{ width: 300 }}
              allowClear
            />
          </Card>

          <Table
            columns={columns}
            dataSource={filteredUsers}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 10, showTotal: (total) => `총 ${total}건`, position: ['bottomRight'] }}
          />
        </Col>

        <Col span={8}>
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            <Card title="거주지 서류" size="small">
              {selectedUser ? (
                <div>
                  <Text strong>{selectedUser.name}</Text>
                  <br />
                  <Text type="secondary">{selectedUser.email}</Text>
                  <div style={{ marginTop: '16px' }}>
                    <Text type="secondary">거주지 서류가 없습니다.</Text>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
                  학생을 선택해주세요.
                </div>
              )}
            </Card>

            <Card title="주소 정보 수정" size="small">
              {selectedUser ? (
                <Form form={form} layout="vertical">
                  <Form.Item label="선택된 학생">
                    <Text strong>{selectedUser.name}</Text>
                    <br />
                    <Text type="secondary">{selectedUser.email}</Text>
                  </Form.Item>

                  <Form.Item label="우편번호" name="postalCode">
                    <Input placeholder="우편번호" />
                  </Form.Item>

                  <Form.Item label="주소" name="address">
                    <TextArea rows={3} placeholder="주소를 입력하세요" />
                  </Form.Item>

                  <Form.Item label="상세주소" name="addressDetail">
                    <Input placeholder="상세주소" />
                  </Form.Item>

                  <Form.Item>
                    <Button type="primary" onClick={handleSaveAddress} block>
                      저장
                    </Button>
                  </Form.Item>
                </Form>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
                  학생을 선택해주세요.
                </div>
              )}
            </Card>
          </Space>
        </Col>
      </Row>
    </div>
  );
};

export default AddressInputPage;
