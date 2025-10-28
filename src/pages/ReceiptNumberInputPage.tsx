import React, { useState, useEffect } from 'react';
import { Card, Button, Typography, Table, Tag, Upload, message, Modal, Form, Input, Row, Col, Spin, Tabs, DatePicker } from 'antd';
import { UploadOutlined, CheckCircleOutlined, CloseCircleOutlined, FileTextOutlined, EditOutlined, InboxOutlined } from '@ant-design/icons';
import Papa from 'papaparse';
import dayjs from 'dayjs';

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
  birthDate?: string;
  email: string;
  university: string;
  degreeType: string;
  receiptNumber?: string;
  serialNumber?: string;
  paymentDate?: string;
  paymentStatus?: string;
  immigrationNumber?: string;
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
              birthDate: row.birthDate || '',
              email: row.email,
              university: row.university,
              degreeType: row.degreeType,
              receiptNumber: row.receiptNumber || undefined,
              serialNumber: row.serialNumber || undefined,
              paymentDate: row.feePaymentDate || undefined,
              paymentStatus: row.paymentStatus || undefined,
              immigrationNumber: row.immigrationNumber || undefined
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
      paymentDate: user.paymentDate && user.paymentDate.trim() !== '' ? dayjs(user.paymentDate) : null,
    });
    setIsManualInputModalVisible(true);
  };

  const handleManualSave = () => {
    form.validateFields().then(values => {
      if (selectedUser) {
        // 날짜를 YYYY-MM-DD 형식의 문자열로 변환
        const formattedValues = {
          ...values,
          paymentDate: values.paymentDate ? values.paymentDate.format('YYYY-MM-DD') : ''
        };
        
        const updated = users.map(user => 
          user.id === selectedUser.id 
            ? { ...user, ...formattedValues }
            : user
        );
        setUsers(updated);
        message.success('영수번호 정보가 저장되었습니다.');
        setIsManualInputModalVisible(false);
      }
    });
  };

  // 수기 입력 대상자 필터링: 결제 완료 OR 출입국 연번 있음 AND 영수번호 없음
  const manualInputTargets = users.filter(user => 
    (user.paymentStatus === 'paid' || user.immigrationNumber) && !user.receiptNumber
  );

  // 수기 입력용 컬럼 (생년월일 포함)
  const manualInputColumns = [
    {
      title: '이름',
      dataIndex: 'name',
      key: 'name',
      width: 120,
      render: (text: string) => <Text strong>{text}</Text>
    },
    {
      title: '여권번호',
      dataIndex: 'passportNumber',
      key: 'passportNumber',
      width: 120,
    },
    {
      title: '생년월일',
      dataIndex: 'birthDate',
      key: 'birthDate',
      width: 110,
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
      title: '상태',
      key: 'status',
      width: 120,
      render: (_: any, record: User) => (
        <>
          {record.paymentStatus === 'paid' && (
            <Tag color="green" style={{ marginBottom: 4 }}>결제완료</Tag>
          )}
          {record.immigrationNumber && (
            <Tag color="blue" style={{ marginBottom: 4 }}>출입국연번</Tag>
          )}
        </>
      )
    },
    {
      title: '액션',
      key: 'action',
      width: 100,
      fixed: 'right' as const,
      render: (_: any, record: User) => (
        <Button 
          size="small" 
          icon={<EditOutlined />}
          onClick={() => handleManualInput(record)}
        >
          입력
        </Button>
      ),
    },
  ];

  // 전체 목록용 컬럼 (기존)
  const allUsersColumns = [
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
          <Tag color="default" icon={<CloseCircleOutlined />}>미입력</Tag>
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
          대량이체명세서 파일을 업로드하거나 수동으로 영수번호를 입력할 수 있습니다.
        </Text>
      </div>

      <Card size="small">
        <Tabs
          defaultActiveKey="manual"
          items={[
            {
              key: 'manual',
              label: (
                <span>
                  <EditOutlined />
                  수기 입력
                </span>
              ),
              children: (
                <div>
                  <div style={{ 
                    marginBottom: '16px',
                    padding: '12px',
                    background: '#e6f7ff',
                    borderRadius: '4px',
                    border: '1px solid #91d5ff'
                  }}>
                    <Text>
                      💡 <Text strong>수기 입력 대상:</Text> 결제를 완료했거나 출입국 연번이 부여되었지만 관납료 영수번호가 비어 있는 학생들입니다.
                    </Text>
                  </div>

                  <div style={{ marginBottom: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <Text strong>입력 대상</Text>
                    <Tag color="blue">{manualInputTargets.length}명</Tag>
                  </div>

                  <Table
                    dataSource={manualInputTargets}
                    columns={manualInputColumns}
                    rowKey="id"
                    pagination={{
                      pageSize: 10,
                      showSizeChanger: true,
                      showTotal: (total) => `총 ${total}명`,
                    }}
                    scroll={{ x: 1000 }}
                  />
                </div>
              ),
            },
            {
              key: 'upload',
              label: (
                <span>
                  <InboxOutlined />
                  파일 업로드
                </span>
              ),
              children: (
                <div>
                  <div style={{ 
                    marginBottom: '16px',
                    padding: '12px',
                    background: '#fff7e6',
                    borderRadius: '4px',
                    border: '1px solid #ffd591'
                  }}>
                    <Text>
                      💡 <Text strong>대량이체명세서 업로드:</Text> Excel 또는 CSV 파일에서 여권번호를 기준으로 영수번호를 자동으로 매칭합니다.
                    </Text>
                  </div>

                  <Dragger
                    accept=".xlsx,.xls,.csv"
                    beforeUpload={handleFileUpload}
                    showUploadList={false}
                    style={{ padding: '40px' }}
                  >
                    <p className="ant-upload-drag-icon">
                      <InboxOutlined style={{ fontSize: '64px', color: '#1890ff' }} />
                    </p>
                    <p className="ant-upload-text" style={{ fontSize: '16px', fontWeight: 500 }}>
                      대량이체명세서 파일을 클릭하거나 드래그하여 업로드하세요
                    </p>
                    <p className="ant-upload-hint" style={{ fontSize: '14px' }}>
                      지원 형식: Excel (.xlsx, .xls), CSV (.csv)
                      <br />
                      <Text type="secondary">여권번호를 기반으로 자동 매칭됩니다.</Text>
                    </p>
                  </Dragger>

                  <div style={{ marginTop: '24px' }}>
                    <Text strong style={{ display: 'block', marginBottom: '12px' }}>전체 현황</Text>
                    <Table
                      dataSource={users}
                      columns={allUsersColumns}
                      rowKey="id"
                      pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `총 ${total}명`,
                      }}
                      scroll={{ x: 1200 }}
                    />
                  </div>
                </div>
              ),
            },
          ]}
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
        width={560}
      >
        {selectedUser && (
          <div>
            <div style={{ marginBottom: '16px', padding: '12px', background: '#f0f9ff', borderRadius: '4px' }}>
              <Row gutter={[16, 8]}>
                <Col span={8}>
                  <Text type="secondary" style={{ fontSize: '12px' }}>이름</Text>
                  <div><Text strong>{selectedUser.name}</Text></div>
                </Col>
                <Col span={8}>
                  <Text type="secondary" style={{ fontSize: '12px' }}>여권번호</Text>
                  <div><Text strong>{selectedUser.passportNumber}</Text></div>
                </Col>
                <Col span={8}>
                  <Text type="secondary" style={{ fontSize: '12px' }}>생년월일</Text>
                  <div><Text strong>{selectedUser.birthDate}</Text></div>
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
                name="paymentDate"
                label="관납료 납부일"
                rules={[{ required: true, message: '납부일을 선택해주세요' }]}
              >
                <DatePicker 
                  style={{ width: '100%' }}
                  placeholder="납부일을 선택하세요"
                  format="YYYY-MM-DD"
                />
              </Form.Item>

              <Form.Item
                name="serialNumber"
                label="관납료 일련번호"
                rules={[{ required: true, message: '일련번호를 입력해주세요' }]}
              >
                <Input placeholder="예: SN-001" />
              </Form.Item>

              <Form.Item
                name="receiptNumber"
                label="관납료 영수번호"
                rules={[{ required: true, message: '영수번호를 입력해주세요' }]}
              >
                <Input placeholder="예: RN-2024-001" />
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ReceiptNumberInputPage;

