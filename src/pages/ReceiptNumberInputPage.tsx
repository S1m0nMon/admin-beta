import React, { useState, useEffect } from 'react';
import { Card, Button, Typography, Table, Tag, Upload, message, Modal, Form, Input, Row, Col, Spin } from 'antd';
import { UploadOutlined, CheckCircleOutlined, CloseCircleOutlined, FileTextOutlined } from '@ant-design/icons';
import Papa from 'papaparse';

const { Title, Text } = Typography;
const { Dragger } = Upload;

interface ReceiptData {
  passportNumber: string;
  receiptNumber: string;
  serialNumber: string;
  paymentDate: string;
}

interface User {
  id: string;
  name: string;
  passportNumber: string;
  email: string;
  university: string;
  degreeType: string;
  receiptNumber?: string;
  serialNumber?: string;
  paymentDate?: string;
}

const ReceiptNumberInputPage: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [users, setUsers] = useState<User[]>([]);
  const [isManualInputModalVisible, setIsManualInputModalVisible] = useState<boolean>(false);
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
              name: row.name,
              passportNumber: row.passportNumber || '',
              email: row.email,
              university: row.university,
              degreeType: row.degreeType,
              receiptNumber: row.receiptNumber || undefined,
              serialNumber: row.serialNumber || undefined,
              paymentDate: row.feePaymentDate || undefined
            }));
            setUsers(parsedUsers);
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
      id: 'APP-2024-001',
      name: '김철수',
      passportNumber: 'M12345678',
      email: 'kim@example.com',
      university: '서울대학교',
      degreeType: '학위',
      receiptNumber: 'RN-2024-001',
      serialNumber: 'SN-001',
      paymentDate: '2024-01-10'
    },
    {
      id: 'APP-2024-002',
      name: '이영희',
      passportNumber: 'M87654321',
      email: 'lee@example.com',
      university: '연세대학교',
      degreeType: '교환',
    },
    {
      id: 'APP-2024-003',
      name: '박민수',
      passportNumber: 'M11223344',
      email: 'park@example.com',
      university: '고려대학교',
      degreeType: '한국어연수',
    }
  ];

  const handleFileUpload = () => {
    // TODO: 실제 파일 파싱 로직 구현
    // Excel/CSV 파일에서 영수증 정보 추출
    message.info('파일 업로드 기능은 준비 중입니다.');
    
    // 예시: 파싱된 영수증 데이터
    const mockReceipts: ReceiptData[] = [
      {
        passportNumber: 'M87654321',
        receiptNumber: 'RN-2024-002',
        serialNumber: 'SN-002',
        paymentDate: '2024-01-15'
      }
    ];

    // 여권번호로 사용자 매칭
    const matched = users.map(user => {
      const receipt = mockReceipts.find(r => r.passportNumber === user.passportNumber);
      if (receipt) {
        return {
          ...user,
          receiptNumber: receipt.receiptNumber,
          serialNumber: receipt.serialNumber,
          paymentDate: receipt.paymentDate
        };
      }
      return user;
    });

    setUsers(matched);
    message.success('영수증 정보가 매칭되었습니다.');

    return false; // prevent default upload
  };

  const handleManualInput = (user: User) => {
    setSelectedUser(user);
    form.setFieldsValue({
      receiptNumber: user.receiptNumber || '',
      serialNumber: user.serialNumber || '',
      paymentDate: user.paymentDate || '',
    });
    setIsManualInputModalVisible(true);
  };

  const handleManualSave = () => {
    form.validateFields().then(values => {
      if (selectedUser) {
        const updated = users.map(user => 
          user.id === selectedUser.id 
            ? { ...user, ...values }
            : user
        );
        setUsers(updated);
        message.success('영수번호 정보가 저장되었습니다.');
        setIsManualInputModalVisible(false);
      }
    });
  };

  const columns = [
    {
      title: '이름',
      dataIndex: 'name',
      key: 'name',
      width: 100,
      render: (text: string) => <Text strong>{text}</Text>
    },
    {
      title: '여권번호',
      dataIndex: 'passportNumber',
      key: 'passportNumber',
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
      render: (type: string) => {
        let color = '#1890ff';
        if (type === '교환') color = '#52c41a';
        else if (type === '한국어연수') color = '#fa8c16';
        return <Text style={{ color, fontWeight: 500 }}>{type}</Text>;
      },
    },
    {
      title: '관납료 영수번호',
      dataIndex: 'receiptNumber',
      key: 'receiptNumber',
      width: 150,
      render: (text: string) => text || <Text type="secondary">-</Text>
    },
    {
      title: '관납료 일련번호',
      dataIndex: 'serialNumber',
      key: 'serialNumber',
      width: 150,
      render: (text: string) => text || <Text type="secondary">-</Text>
    },
    {
      title: '관납료 납부일',
      dataIndex: 'paymentDate',
      key: 'paymentDate',
      width: 120,
      render: (text: string) => text || <Text type="secondary">-</Text>
    },
    {
      title: '납부 상태',
      key: 'status',
      width: 100,
      render: (_: any, record: User) => 
        record.receiptNumber ? (
          <Tag color="success" icon={<CheckCircleOutlined />}>완료</Tag>
        ) : (
          <Tag color="default" icon={<CloseCircleOutlined />}>미납</Tag>
        )
    },
    {
      title: '액션',
      key: 'action',
      width: 120,
      render: (_: any, record: User) => (
        <Button size="small" onClick={() => handleManualInput(record)}>
          {record.receiptNumber ? '수정' : '입력'}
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
        <Title level={2}>관납료 영수번호 입력</Title>
        <Text type="secondary">
          은행 영수증 파일을 업로드하거나 수동으로 영수번호를 입력할 수 있습니다.
        </Text>
      </div>

      {/* 파일 업로드 영역 */}
      <Card size="small" style={{ marginBottom: '24px' }}>
        <Title level={4} style={{ marginBottom: '16px' }}>
          <FileTextOutlined style={{ marginRight: '8px' }} />
          영수증 파일 업로드
        </Title>
        <Dragger
          accept=".xlsx,.xls,.csv"
          beforeUpload={handleFileUpload}
          showUploadList={false}
          style={{ padding: '20px' }}
        >
          <p className="ant-upload-drag-icon">
            <UploadOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
          </p>
          <p className="ant-upload-text">
            은행 영수증 파일을 클릭하거나 드래그하여 업로드하세요
          </p>
          <p className="ant-upload-hint">
            지원 형식: Excel (.xlsx, .xls), CSV (.csv)
            <br />
            여권번호를 기반으로 자동 매칭됩니다.
          </p>
        </Dragger>
      </Card>

      {/* 사용자 목록 */}
      <Card 
        size="small"
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Text strong>관납료 납부 현황</Text>
            <Tag color="green">
              {users.filter(u => u.receiptNumber).length}명 납부 완료
            </Tag>
            <Tag color="default">
              {users.filter(u => !u.receiptNumber).length}명 미납
            </Tag>
          </div>
        }
      >
        <Table
          dataSource={users}
          columns={columns}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `총 ${total}명`,
          }}
          scroll={{ x: 1000 }}
        />
      </Card>

      {/* 수동 입력 모달 */}
      <Modal
        title={selectedUser ? `${selectedUser.name} - 관납료 영수번호 입력` : ''}
        open={isManualInputModalVisible}
        onCancel={() => setIsManualInputModalVisible(false)}
        onOk={handleManualSave}
        okText="저장"
        cancelText="취소"
        width={500}
      >
        {selectedUser && (
          <div>
            <div style={{ marginBottom: '16px', padding: '12px', background: '#f0f9ff', borderRadius: '4px' }}>
              <Row gutter={[16, 8]}>
                <Col span={12}>
                  <Text type="secondary" style={{ fontSize: '12px' }}>이름</Text>
                  <div><Text strong>{selectedUser.name}</Text></div>
                </Col>
                <Col span={12}>
                  <Text type="secondary" style={{ fontSize: '12px' }}>여권번호</Text>
                  <div><Text strong>{selectedUser.passportNumber}</Text></div>
                </Col>
                <Col span={12}>
                  <Text type="secondary" style={{ fontSize: '12px' }}>대학교</Text>
                  <div><Text>{selectedUser.university}</Text></div>
                </Col>
                <Col span={12}>
                  <Text type="secondary" style={{ fontSize: '12px' }}>학위구분</Text>
                  <div><Text>{selectedUser.degreeType}</Text></div>
                </Col>
              </Row>
            </div>

            <Form form={form} layout="vertical">
              <Form.Item
                name="receiptNumber"
                label="관납료 영수번호"
                rules={[{ required: true, message: '영수번호를 입력해주세요' }]}
              >
                <Input placeholder="예: RN-2024-001" />
              </Form.Item>

              <Form.Item
                name="serialNumber"
                label="관납료 일련번호"
                rules={[{ required: true, message: '일련번호를 입력해주세요' }]}
              >
                <Input placeholder="예: SN-001" />
              </Form.Item>

              <Form.Item
                name="paymentDate"
                label="관납료 납부일"
                rules={[{ required: true, message: '납부일을 입력해주세요' }]}
              >
                <Input placeholder="YYYY-MM-DD" />
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ReceiptNumberInputPage;

