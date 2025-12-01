import React, { useState, useEffect } from 'react';
import { Typography, Card, Button, Table, Tabs, Alert, Tag, Modal, Form, Input, message, Flex, Row, Col, DatePicker } from 'antd';
import { EditOutlined } from '@ant-design/icons';
import Papa from 'papaparse';

const { Title, Text } = Typography;

interface ReceiptUser {
  id: string;
  name: string;
  passportNumber: string;
  birthDate: string;
  university: string;
  degreeType: string;
  status: string[];
}

const ReceiptNumberInputPage: React.FC = () => {
  const [users, setUsers] = useState<ReceiptUser[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<ReceiptUser | null>(null);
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
            const parsedUsers = results.data
              .filter((row: any) => row.paymentStatus === 'paid' || row.immigrationNumber)
              .map((row: any) => {
                const statuses = [];
                if (row.paymentStatus === 'paid') statuses.push('결제완료');
                if (row.immigrationNumber) statuses.push('출입국연번');

                return {
                  id: row.id,
                  name: row.name,
                  passportNumber: row.passportNumber || '-',
                  birthDate: row.birthDate,
                  university: row.university,
                  degreeType: row.degreeType,
                  status: statuses,
                };
              }) as ReceiptUser[];
            setUsers(parsedUsers);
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

  const handleInputClick = (user: ReceiptUser) => {
    setSelectedUser(user);
    setModalVisible(true);
  };

  const handleSaveReceipt = () => {
    form.validateFields().then(values => {
      message.success(`${selectedUser?.name}의 영수번호가 저장되었습니다.`);
      setModalVisible(false);
      form.resetFields();
    });
  };

  const getDegreeTypeColor = (type: string) => {
    if (type === '학위') return 'blue';
    if (type === '교환') return 'green';
    if (type === '한국어연수') return 'orange';
    return 'default';
  };

  const columns = [
    {
      title: '이름',
      dataIndex: 'name',
      key: 'name',
      width: 120,
      render: (text: string) => (
        <Text style={{ userSelect: 'all', whiteSpace: 'nowrap' }}>{text}</Text>
      ),
    },
    {
      title: '여권번호',
      dataIndex: 'passportNumber',
      key: 'passportNumber',
      width: 120,
      render: (text: string) => (
        <Text style={{ userSelect: 'all', whiteSpace: 'nowrap' }}>{text}</Text>
      ),
    },
    {
      title: '생년월일',
      dataIndex: 'birthDate',
      key: 'birthDate',
      width: 120,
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
      render: (type: string) => (
        <Tag color={getDegreeTypeColor(type)}>{type}</Tag>
      ),
    },
    {
      title: '상태',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (statuses: string[]) => (
        <Flex align="center" gap="small">
          {statuses.map((status, idx) => (
            <Tag key={idx} color={status === '결제완료' ? 'green' : 'blue'}>
              {status}
            </Tag>
          ))}
        </Flex>
      ),
    },
    {
      title: '액션',
      key: 'action',
      width: 80,
      render: (_: any, record: ReceiptUser) => (
        <Button size="small" onClick={() => handleInputClick(record)}>
          입력
        </Button>
      ),
    },
  ];

  return (
    <Card>
      <Tabs
        defaultActiveKey="manual"
        items={[
          {
            key: 'manual',
            label: (
              <Flex align="center">
                <EditOutlined />
                <Text>수기입력</Text>
              </Flex>
            ),
            children: (
              <Flex vertical gap="middle">
                <Alert
                  message={
                    <Text>
                      💡 <Text strong>수기 입력 대상:</Text> 결제를 완료했거나 출입국 연번이 부여되었지만 관납료 영수번호가 비어 있는 학생들입니다.
                    </Text>
                  }
                  type="info"
                  showIcon={false}
                />

                <Flex vertical gap="small">
                  <Flex align="center" gap="small">
                    <Text strong>입력 대상</Text>
                    <Text type="secondary">{users.length}건</Text>
                  </Flex>

                  <Table
                    columns={columns}
                    dataSource={users}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                      pageSize: 10,
                      showTotal: (total) => `총 ${total}건`,
                      position: ['bottomCenter']
                    }}
                    scroll={{ x: 1000 }}
                  />
                </Flex>
              </Flex>
            ),
          },
        ]}
      />

      <Modal
        title="관납료 영수번호 입력"
        open={modalVisible}
        onOk={handleSaveReceipt}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        okText="저장"
        cancelText="취소"
      >
        {selectedUser && (
          <Flex vertical gap="middle">
            <Alert
              message={
                <Row gutter={[16, 8]}>
                  <Col span={8}>
                    <Flex vertical style={{ gap: 2 }}>
                      <Text type="secondary">이름</Text>
                      <Text strong>{selectedUser.name}</Text>
                    </Flex>
                  </Col>
                  <Col span={8}>
                    <Flex vertical style={{ gap: 2 }}>
                      <Text type="secondary">여권번호</Text>
                      <Text strong>{selectedUser.passportNumber}</Text>
                    </Flex>
                  </Col>
                  <Col span={8}>
                    <Flex vertical style={{ gap: 2 }}>
                      <Text type="secondary">생년월일</Text>
                      <Text strong>{selectedUser.birthDate}</Text>
                    </Flex>
                  </Col>
                  <Col span={12}>
                    <Flex vertical style={{ gap: 2 }}>
                      <Text type="secondary">대학교</Text>
                      <Text strong>{selectedUser.university}</Text>
                    </Flex>
                  </Col>
                  <Col span={12}>
                    <Flex vertical style={{ gap: 2 }}>
                      <Text type="secondary">학위구분</Text>
                      <Text strong>{selectedUser.degreeType}</Text>
                    </Flex>
                  </Col>
                </Row>
              }
              type="info"
              showIcon={false}
            />

            <Form form={form} layout="vertical">
              <Form.Item
                label="관납료 납부일"
                name="paymentDate"
                rules={[{ required: true, message: '납부일을 선택하세요' }]}
              >
                <DatePicker
                  placeholder="납부일을 선택하세요"
                  style={{ width: '100%' }}
                  format="YYYY-MM-DD"
                />
              </Form.Item>

              <Form.Item
                label="관납료 일련번호"
                name="serialNumber"
                rules={[{ required: true, message: '일련번호를 입력해주세요' }]}
              >
                <Input placeholder="예: 001" maxLength={5} />
              </Form.Item>

              <Form.Item
                label="관납료 영수번호"
                name="receiptNumber"
                rules={[{ required: true, message: '영수번호를 입력해주세요' }]}
              >
                <Input placeholder="예: RN-2024-001" />
              </Form.Item>
            </Form>
          </Flex>
        )}
      </Modal>
    </Card>
  );
};

export default ReceiptNumberInputPage;
