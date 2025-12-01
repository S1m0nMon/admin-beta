import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Button, Tag, Typography, Card, Input, Select, Row, Col, Form, Spin } from 'antd';
import { SearchOutlined, FilterOutlined } from '@ant-design/icons';
import Papa from 'papaparse';

const { Title } = Typography;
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
  createdAt: string;
  // Add other fields as needed from the CSV or API
}

const UserListPage: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState<string>('');
  const [searchField, setSearchField] = useState<string>('name');
  const [loading, setLoading] = useState<boolean>(true);
  const [users, setUsers] = useState<User[]>([]);
  const [displayUsers, setDisplayUsers] = useState<User[]>([]);

  // Load CSV data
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
              createdAt: row.createdAt || new Date().toISOString().split('T')[0],
            })) as User[];
            setUsers(parsedUsers);
            setDisplayUsers(parsedUsers);
            setLoading(false);
          },
          error: (error: Error) => {
            console.error('CSV Parse Error:', error);
            setLoading(false);
          }
        });
      })
      .catch((error: Error) => {
        console.error('CSV Load Error:', error);
        setLoading(false);
      });
  }, []);

  const columns = [
    {
      title: '이름',
      dataIndex: 'name',
      key: 'name',
      width: 120,
      render: (text: string, record: User) => (
        <Button
          type="link"
          onClick={() => navigate(`/user-management/${record.id}`)}
          style={{ padding: 0, height: 'auto' }}
        >
          {text}
        </Button>
      )
    },
    {
      title: '이메일',
      dataIndex: 'email',
      key: 'email',
      width: 200,
    },
    {
      title: '전화번호',
      dataIndex: 'phone',
      key: 'phone',
      width: 150,
    },
    {
      title: '역할',
      key: 'role',
      width: 100,
      render: () => '학생', // Hardcoded for now
    },
    {
      title: '상태',
      dataIndex: 'progressStatus',
      key: 'progressStatus',
      width: 120,
      render: (status: string) => {
        let color = 'default';
        if (status === '승인완료') color = 'success';
        else if (status === '심사중') color = 'processing';
        else if (status === '보완 요청') color = 'warning';
        return <Tag color={color}>{status}</Tag>;
      }
    },
    {
      title: '가입일',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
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

    if (searchValue) {
      const lowerSearch = searchValue.toLowerCase();
      filtered = filtered.filter(user => {
        const fieldValue = (user as any)[searchField];
        return fieldValue ? String(fieldValue).toLowerCase().includes(lowerSearch) : false;
      });
    }

    if (filterValues.universities?.length) {
      filtered = filtered.filter(user => filterValues.universities.includes(user.university));
    }

    if (filterValues.degreeTypes?.length) {
      filtered = filtered.filter(user => filterValues.degreeTypes.includes(user.degreeType));
    }

    setDisplayUsers(filtered);
  };

  const universities = ['서울대학교', '연세대학교', '고려대학교', '성균관대학교', '한양대학교'];
  const degreeTypes = ['학위', '교환', '한국어연수'];

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title level={2}>사용자 관리</Title>
      </div>

      <Card size="small" style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Select
            value={searchField}
            onChange={setSearchField}
            style={{ width: 120 }}
          >
            <Option value="name">이름</Option>
            <Option value="email">이메일</Option>
            <Option value="phone">전화번호</Option>
          </Select>
          <Search
            placeholder="검색어를 입력하세요"
            onSearch={handleSearch}
            style={{ width: 300 }}
            allowClear
          />
        </div>
      </Card>

      <Card size="small" style={{ marginBottom: '16px' }}>
        <Form form={form} layout="inline" onValuesChange={handleFilterChange}>
          <Form.Item name="universities" label="대학교">
            <Select mode="multiple" style={{ width: 200 }} placeholder="전체" allowClear>
              {universities.map(u => <Option key={u} value={u}>{u}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="degreeTypes" label="학위구분">
            <Select mode="multiple" style={{ width: 200 }} placeholder="전체" allowClear>
              {degreeTypes.map(d => <Option key={d} value={d}>{d}</Option>)}
            </Select>
          </Form.Item>
          <Button icon={<FilterOutlined />} onClick={() => { form.resetFields(); setSearchText(''); setDisplayUsers(users); }}>
            초기화
          </Button>
        </Form>
      </Card>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
        </div>
      ) : (
        <Table
          columns={columns}
          dataSource={displayUsers}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      )}
    </div>
  );
};

export default UserListPage;