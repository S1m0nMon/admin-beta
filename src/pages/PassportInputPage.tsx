import React, { useState, useEffect } from 'react';
import { Typography, Card, Input, Button, Table, Space, Form, message, Row, Col, Select, DatePicker, Image, Flex } from 'antd';
import { SearchOutlined, CopyOutlined } from '@ant-design/icons';
import Papa from 'papaparse';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

interface PassportUser {
  id: string;
  name: string;
  email: string;
  visaInquiryStatus: string;
  passportInputStatus: string;
  passportImage?: string;
}

const PassportInputPage: React.FC = () => {
  const [users, setUsers] = useState<PassportUser[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<PassportUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<PassportUser | null>(null);
  const [searchText, setSearchText] = useState<string>('');
  const [searchField, setSearchField] = useState<string>('이메일');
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
              visaInquiryStatus: row.progressStatus === '승인완료' ? '성공' : '실패',
              passportInputStatus: row.passportNumber ? '완료' : '미완료',
              passportImage: 'https://via.placeholder.com/400x300/f0f0f0/666?text=Passport+Image',
            })) as PassportUser[];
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
      const filtered = users.filter(user => {
        const lowerSearch = value.toLowerCase();
        if (searchField === '이메일') {
          return user.email.toLowerCase().includes(lowerSearch);
        }
        return user.name.toLowerCase().includes(lowerSearch);
      });
      setFilteredUsers(filtered);
    }
  };

  const handleSelectUser = (user: PassportUser) => {
    setSelectedUser(user);
    form.setFieldsValue({
      passportNumber: 'P02829207',
      surName: '',
      givenName: '',
      fullName: '',
      gender: undefined,
      countryCode: 'KOR',
      birthDate: dayjs('2006-09-07'),
      issueDate: undefined,
      expiryDate: undefined,
    });
  };

  const handleSavePassportInfo = () => {
    form.validateFields().then(values => {
      if (selectedUser) {
        message.success(`${selectedUser.name}의 여권 정보가 저장되었습니다.`);
      }
    });
  };

  const handleExpiryPreset = (years: number) => {
    const issueDate = form.getFieldValue('issueDate');
    if (issueDate) {
      form.setFieldsValue({
        expiryDate: dayjs(issueDate).add(years, 'year'),
      });
    }
  };

  const columns = [
    {
      title: 'Application ID',
      dataIndex: 'id',
      key: 'id',
      width: 120,
      align: 'center' as const,
      render: (text: string) => (
        <Text copyable={{ icon: <CopyOutlined /> }}>{text}</Text>
      ),
    },
    {
      title: '이름',
      dataIndex: 'name',
      key: 'name',
      width: 120,
      align: 'center' as const,
      render: (text: string) => (
        <Text style={{ userSelect: 'all', whiteSpace: 'nowrap' }}>{text}</Text>
      ),
    },
    {
      title: '이메일',
      dataIndex: 'email',
      key: 'email',
      width: 180,
      align: 'center' as const,
      render: (text: string) => (
        <Text style={{ userSelect: 'all', whiteSpace: 'nowrap' }}>{text}</Text>
      ),
    },
    {
      title: '사증조회',
      dataIndex: 'visaInquiryStatus',
      key: 'visaInquiryStatus',
      width: 80,
      align: 'center' as const,
      render: (status: string) => (
        <span className={`ant-tag ${status === '성공' ? 'ant-tag-green' : 'ant-tag-red'}`}>
          {status}
        </span>
      ),
    },
    {
      title: '여권정보입력',
      dataIndex: 'passportInputStatus',
      key: 'passportInputStatus',
      width: 80,
      align: 'center' as const,
      render: (status: string) => (
        <span className={`ant-tag ${status === '완료' ? 'ant-tag-green' : 'ant-tag-red'}`}>
          {status}
        </span>
      ),
    },
    {
      title: '액션',
      key: 'action',
      width: 60,
      align: 'center' as const,
      render: (_: any, record: PassportUser) => (
        <Button
          size="small"
          type="primary"
          onClick={() => handleSelectUser(record)}
        >
          선택
        </Button>
      ),
    },
  ];

  return (
    <Card>
      <Flex vertical gap={8}>
        <Title level={4} style={{ margin: 0 }}>여권 정보 입력</Title>
      </Flex>

      <Row gutter={4} style={{ marginTop: 16 }}>
        <Col span={11}>
          <Card title="검토 리스트" size="small">
            <Card size="small" style={{ marginBottom: 16 }}>
              <Flex vertical gap="small">
                <Row gutter={16}>
                  <Col span={6}>
                    <Select
                      value={searchField}
                      onChange={setSearchField}
                      style={{ width: '100%' }}
                      allowClear
                    >
                      <Option value="이메일">이메일</Option>
                      <Option value="이름">이름</Option>
                    </Select>
                  </Col>
                  <Col span={18}>
                    <Input.Search
                      placeholder="이메일로 검색"
                      onSearch={handleSearch}
                      onChange={(e) => handleSearch(e.target.value)}
                      allowClear
                      prefix={<SearchOutlined />}
                    />
                  </Col>
                </Row>

                <Table
                  columns={columns}
                  dataSource={filteredUsers}
                  rowKey="id"
                  loading={loading}
                  pagination={{ pageSize: 10, showTotal: (total) => `총 ${total}건`, position: ['bottomCenter'] }}
                  size="small"
                  scroll={{ x: 'max-content' }}
                  rowClassName={(record) => record.id === selectedUser?.id ? 'ant-table-row-selected' : ''}
                />
              </Flex>
            </Card>
          </Card>
        </Col>

        <Col span={7}>
          <Card title="여권" size="small">
            <Flex vertical gap="small" style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 200px)', height: '100%' }}>
              {selectedUser ? (
                <Flex align="center" justify="center" vertical style={{ flexShrink: 0, width: '100%', height: 'auto' }}>
                  <Image
                    alt="여권"
                    width="100%"
                    src={selectedUser.passportImage}
                    preview={{
                      mask: (
                        <div>
                          <SearchOutlined /> 미리보기
                        </div>
                      ),
                    }}
                  />
                </Flex>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
                  학생을 선택해주세요.
                </div>
              )}
            </Flex>
          </Card>
        </Col>

        <Col span={6}>
          <Card title="여권 정보 수정" size="small">
            {selectedUser ? (
              <Flex vertical gap="small">
                <Form form={form} layout="vertical">
                  <Form.Item
                    label="여권번호"
                    name="passportNumber"
                    rules={[{ required: true, message: '여권번호를 입력해주세요' }]}
                    style={{ marginBottom: 12 }}
                  >
                    <Input placeholder="여권번호를 입력해주세요" />
                  </Form.Item>

                  <Form.Item
                    label="성"
                    name="surName"
                    style={{ marginBottom: 12 }}
                  >
                    <Input placeholder="성을 입력해주세요" maxLength={39} />
                  </Form.Item>

                  <Form.Item
                    label="이름"
                    name="givenName"
                    rules={[{ required: true, message: '이름을 입력해주세요' }]}
                    style={{ marginBottom: 12 }}
                  >
                    <Input placeholder="이름을 입력해주세요" maxLength={39} />
                  </Form.Item>

                  <Form.Item
                    label="전체이름"
                    name="fullName"
                    rules={[{ required: true, message: '전체이름을 입력해주세요' }]}
                    style={{ marginBottom: 12 }}
                  >
                    <Input placeholder="전체이름을 입력해주세요" maxLength={39} disabled />
                  </Form.Item>

                  <Row gutter={4}>
                    <Col span={12}>
                      <Form.Item
                        label="성별"
                        name="gender"
                        rules={[{ required: true, message: '성별을 선택해주세요' }]}
                        style={{ marginBottom: 12 }}
                      >
                        <Select placeholder="성별을 선택해주세요">
                          <Option value="M">남성</Option>
                          <Option value="F">여성</Option>
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        label="국가코드"
                        name="countryCode"
                        rules={[{ required: true, message: '국가코드를 선택해주세요' }]}
                        style={{ marginBottom: 12 }}
                      >
                        <Select placeholder="국가코드" showSearch>
                          <Option value="KOR">KOR</Option>
                          <Option value="USA">USA</Option>
                          <Option value="CHN">CHN</Option>
                          <Option value="JPN">JPN</Option>
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={4}>
                    <Col span={24}>
                      <Form.Item
                        label="생년월일"
                        name="birthDate"
                        rules={[{ required: true, message: '생년월일을 선택하세요' }]}
                        style={{ marginBottom: 12 }}
                      >
                        <DatePicker
                          placeholder="생년월일을 선택하세요"
                          style={{ width: '100%' }}
                          format="YYYY-MM-DD"
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={4}>
                    <Col span={24}>
                      <Form.Item
                        label="발급일"
                        name="issueDate"
                        rules={[{ required: true, message: '발급일을 선택하세요' }]}
                        style={{ marginBottom: 12 }}
                      >
                        <DatePicker
                          placeholder="발급일을 선택하세요"
                          style={{ width: '100%' }}
                          format="YYYY-MM-DD"
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={4}>
                    <Col span={24}>
                      <Form.Item
                        label="만료일"
                        rules={[{ required: true, message: '만료일을 선택하세요' }]}
                        style={{ marginBottom: 12 }}
                      >
                        <Flex vertical gap="small">
                          <Row gutter={4}>
                            <Col span={8}>
                              <Button block onClick={() => handleExpiryPreset(1)} disabled={!form.getFieldValue('issueDate')}>
                                1년
                              </Button>
                            </Col>
                            <Col span={8}>
                              <Button block onClick={() => handleExpiryPreset(5)} disabled={!form.getFieldValue('issueDate')}>
                                5년
                              </Button>
                            </Col>
                            <Col span={8}>
                              <Button block onClick={() => handleExpiryPreset(10)} disabled={!form.getFieldValue('issueDate')}>
                                10년
                              </Button>
                            </Col>
                          </Row>
                          <Form.Item name="expiryDate" noStyle>
                            <DatePicker
                              placeholder="만료일을 선택하세요"
                              style={{ width: '100%' }}
                              format="YYYY-MM-DD"
                            />
                          </Form.Item>
                        </Flex>
                      </Form.Item>
                    </Col>
                  </Row>
                </Form>

                <Flex align="center" justify="space-between" gap="small">
                  <Button type="primary" onClick={handleSavePassportInfo} block>
                    저장
                  </Button>
                </Flex>
              </Flex>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
                학생을 선택해주세요.
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </Card>
  );
};

export default PassportInputPage;
