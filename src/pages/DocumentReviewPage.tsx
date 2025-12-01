import React, { useState } from 'react';
import { Table, Button, Space, Tag, Typography, Card, Modal, message, Checkbox, Select, DatePicker, Input, Row, Col } from 'antd';
import { EyeOutlined, CheckOutlined, CloseOutlined, FileTextOutlined, SearchOutlined, CalendarOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;
const { Option } = Select;

interface DocumentRecord {
  key: string;
  id: string; // 서류 제출 ID
  email: string; // 사용자 이메일
  department: string; // 소속 부처
  type: string; // 서류 유형
  submittedAt: string; // 서류 제출 일시
  assignedAt: string; // 검토 할당 일시
  expirationDate: string; // 체류 만료일
  assignmentId: string; // 검토 할당 ID
  status: 'pending' | 'approved' | 'rejected';
  isSupplemental: boolean;
  requestReason?: string;
  title: string; // Keep for modal compatibility or remove if not needed
  applicant: string; // Keep for modal compatibility
}

const DocumentReviewPage: React.FC = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<DocumentRecord | null>(null);
  const [showSupplementalOnly, setShowSupplementalOnly] = useState(false);
  const [includeCompleted, setIncludeCompleted] = useState(false);
  const [searchEmail, setSearchEmail] = useState('');

  // Mock Data
  const mockData: DocumentRecord[] = [
    {
      key: '1',
      id: '2208',
      email: 'y1*****@test.com',
      department: '중앙대 서울 학위 (1)',
      type: '여권',
      submittedAt: '2025-11-05 23:12',
      assignedAt: '2025-11-06 13:52',
      expirationDate: '-',
      assignmentId: '1776',
      status: 'pending',
      isSupplemental: false,
      title: '여권 사본',
      applicant: '김철수'
    },
    {
      key: '2',
      id: '2228',
      email: 'ba******@hirediversity.club',
      department: '중앙대 서울 학위 (1)',
      type: '여권',
      submittedAt: '2025-11-06 10:58',
      assignedAt: '2025-11-06 13:52',
      expirationDate: '-',
      assignmentId: '1777',
      status: 'pending',
      isSupplemental: true,
      requestReason: '여권 만료일 식별 불가',
      title: '여권 사본 (보완)',
      applicant: '이영희'
    },
    {
      key: '3',
      id: '2237',
      email: 'ja*@303aaa.com',
      department: '한양대 학위 (20)',
      type: '여권',
      submittedAt: '2025-11-06 11:09',
      assignedAt: '2025-11-06 13:52',
      expirationDate: '-',
      assignmentId: '1778',
      status: 'approved',
      isSupplemental: false,
      title: '여권 사본',
      applicant: '박민수'
    },
    {
      key: '4',
      id: '479',
      email: 'So*****@test.com',
      department: '테스트용 학위 (72)',
      type: '거주지 서류',
      submittedAt: '2025-07-10 19:32',
      assignedAt: '2025-07-18 22:14',
      expirationDate: '2025-08-15',
      assignmentId: '603',
      status: 'pending',
      isSupplemental: true,
      requestReason: '주소지 불일치',
      title: '거주지 입증 서류 (보완)',
      applicant: '최수민'
    }
  ];

  const showModal = (record: DocumentRecord) => {
    setSelectedDocument(record);
    setIsModalVisible(true);
  };

  const handleApprove = () => {
    message.success('서류가 승인되었습니다.');
    setIsModalVisible(false);
  };

  const handleReject = () => {
    message.error('서류가 거부되었습니다.');
    setIsModalVisible(false);
  };

  const columns: ColumnsType<DocumentRecord> = [
    {
      title: '서류 제출 ID',
      dataIndex: 'id',
      key: 'id',
      width: 120,
    },
    {
      title: '사용자 이메일',
      dataIndex: 'email',
      key: 'email',
      width: 200,
      render: (text) => <Button type="text" size="small">{text}</Button>
    },
    {
      title: '소속 부처',
      dataIndex: 'department',
      key: 'department',
      width: 200,
      render: (text) => <Tag color="magenta" style={{ borderRadius: '20px' }}>{text}</Tag>
    },
    {
      title: '서류 유형',
      dataIndex: 'type',
      key: 'type',
      width: 150,
      render: (text, record) => (
        <Space>
          <Tag color="orange" style={{ borderRadius: '20px' }}>{text}</Tag>
          {record.isSupplemental && <Tag color="purple">보완서류</Tag>}
        </Space>
      )
    },
    {
      title: '서류 제출 일시',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      width: 180,
    },
    {
      title: '검토 할당 일시',
      dataIndex: 'assignedAt',
      key: 'assignedAt',
      width: 180,
    },
    {
      title: '체류 만료일',
      dataIndex: 'expirationDate',
      key: 'expirationDate',
      width: 150,
      render: (text) => <Text type="secondary">{text}</Text>
    },
    {
      title: '검토 할당 ID',
      dataIndex: 'assignmentId',
      key: 'assignmentId',
      width: 120,
    },
    {
      title: '액션',
      key: 'action',
      fixed: 'right',
      width: 100,
      render: (_, record) => (
        <Button icon={<EyeOutlined />} size="small" onClick={() => showModal(record)}>
          보기
        </Button>
      ),
    },
  ];

  // Filter logic
  const filteredData = mockData.filter(item => {
    if (showSupplementalOnly && !item.isSupplemental) return false;
    if (!includeCompleted && item.status !== 'pending') return false;
    if (searchEmail && !item.email.includes(searchEmail)) return false;
    return true;
  });

  return (
    <div style={{ padding: '24px' }}>
      <Card style={{ marginBottom: '24px', borderRadius: '8px', border: '1px solid #e5e7eb' }} bodyStyle={{ padding: '24px' }}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Title level={4} style={{ margin: 0 }}>문서 검토 뷰</Title>
          </div>

          <div style={{ padding: '24px', backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              {/* Row 1: Service Type & Doc Type */}
              <Row gutter={16}>
                <Col span={12}>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Text strong>서비스 유형:</Text>
                    <Select placeholder="선택" style={{ width: '100%' }}>
                      <Option value="type1">유형 1</Option>
                      <Option value="type2">유형 2</Option>
                    </Select>
                  </Space>
                </Col>
                <Col span={12}>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Text strong>문서 유형:</Text>
                    <Select placeholder="선택" style={{ width: '100%' }}>
                      <Option value="doc1">여권</Option>
                      <Option value="doc2">거주지 서류</Option>
                    </Select>
                  </Space>
                </Col>
              </Row>

              {/* Row 2: Expiration Date */}
              <Row gutter={16}>
                <Col span={24}>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Text strong>체류 만료일:</Text>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <DatePicker style={{ flex: 1 }} />
                      <Button>3일 이내</Button>
                      <Button>5일 이내</Button>
                      <Button>7일 이내</Button>
                    </div>
                  </Space>
                </Col>
              </Row>

              {/* Row 3: Checkboxes */}
              <Row gutter={16}>
                <Col span={24}>
                  <Space size="large">
                    <Checkbox
                      checked={includeCompleted}
                      onChange={(e) => setIncludeCompleted(e.target.checked)}
                    >
                      완료된 검토 포함
                    </Checkbox>
                    <Checkbox
                      checked={showSupplementalOnly}
                      onChange={(e) => setShowSupplementalOnly(e.target.checked)}
                    >
                      출입국 보완서류만 보기
                    </Checkbox>
                  </Space>
                </Col>
              </Row>

              {/* Row 4: Email Search */}
              <Row gutter={16}>
                <Col span={24}>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Text strong>이메일:</Text>
                    <Input
                      prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                      placeholder="이메일 검색"
                      value={searchEmail}
                      onChange={(e) => setSearchEmail(e.target.value)}
                    />
                  </Space>
                </Col>
              </Row>
            </Space>
          </div>
        </Space>
      </Card>

      <Card bodyStyle={{ padding: 0 }} style={{ borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        <Table
          columns={columns}
          dataSource={filteredData}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} / 총 ${total}개`,
          }}
          scroll={{ x: 1300 }}
        />
      </Card>

      <Modal
        title="서류 상세 보기"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[
          <Button key="reject" danger icon={<CloseOutlined />} onClick={handleReject}>
            거부
          </Button>,
          <Button key="approve" type="primary" icon={<CheckOutlined />} onClick={handleApprove}>
            승인
          </Button>,
        ]}
        width={800}
      >
        {selectedDocument && (
          <div>
            <p><strong>서류 ID:</strong> {selectedDocument.id}</p>
            <p><strong>제목:</strong> {selectedDocument.title}</p>
            <p><strong>신청자:</strong> {selectedDocument.applicant}</p>
            <p><strong>서류 유형:</strong> {selectedDocument.type}</p>
            <p><strong>제출일:</strong> {selectedDocument.submittedAt}</p>
            {selectedDocument.isSupplemental && (
              <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#f9f0ff', border: '1px solid #d3adf7', borderRadius: '4px' }}>
                <p style={{ color: '#722ed1', fontWeight: 'bold', marginBottom: '4px' }}>출입국 보완 요청 사유:</p>
                <p style={{ margin: 0 }}>{selectedDocument.requestReason}</p>
              </div>
            )}
            <div style={{ marginTop: '16px', padding: '16px', border: '1px solid #d9d9d9', borderRadius: '4px' }}>
              <p>서류 내용 미리보기 영역</p>
              <p>실제 서류 이미지나 PDF가 여기에 표시됩니다.</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DocumentReviewPage;
