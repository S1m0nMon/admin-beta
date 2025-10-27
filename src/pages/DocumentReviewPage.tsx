import React from 'react';
import { Table, Button, Space, Tag, Typography, Card, Modal, message } from 'antd';
import { EyeOutlined, CheckOutlined, CloseOutlined, FileTextOutlined } from '@ant-design/icons';

const { Title } = Typography;

const DocumentReviewPage: React.FC = () => {
  const [isModalVisible, setIsModalVisible] = React.useState(false);
  const [selectedDocument, setSelectedDocument] = React.useState<any>(null);

  const showModal = (record: any) => {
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

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: '제목',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '신청자',
      dataIndex: 'applicant',
      key: 'applicant',
    },
    {
      title: '서류 유형',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={type === 'identity' ? 'blue' : type === 'income' ? 'green' : 'orange'}>
          {type === 'identity' ? '신분증' : type === 'income' ? '소득증명' : '기타'}
        </Tag>
      ),
    },
    {
      title: '상태',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'pending' ? 'orange' : status === 'approved' ? 'green' : 'red'}>
          {status === 'pending' ? '대기중' : status === 'approved' ? '승인' : '거부'}
        </Tag>
      ),
    },
    {
      title: '제출일',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
    },
    {
      title: '액션',
      key: 'action',
      render: (record: any) => (
        <Space size="middle">
          <Button icon={<EyeOutlined />} size="small" onClick={() => showModal(record)}>
            보기
          </Button>
          <Button type="primary" icon={<CheckOutlined />} size="small">
            승인
          </Button>
          <Button danger icon={<CloseOutlined />} size="small">
            거부
          </Button>
        </Space>
      ),
    },
  ];

  const data = [
    {
      key: '1',
      id: 'DOC001',
      title: '신분증 사본',
      applicant: '김철수',
      type: 'identity',
      status: 'pending',
      submittedAt: '2024-01-15',
    },
    {
      key: '2',
      id: 'DOC002',
      title: '소득증명서',
      applicant: '이영희',
      type: 'income',
      status: 'pending',
      submittedAt: '2024-01-20',
    },
    {
      key: '3',
      id: 'DOC003',
      title: '주소증명서',
      applicant: '박민수',
      type: 'other',
      status: 'approved',
      submittedAt: '2024-01-25',
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <Title level={2}>서류 검토</Title>
        <Button type="primary" icon={<FileTextOutlined />}>
          새 서류 등록
        </Button>
      </div>

      <Card>
        <Table
          columns={columns}
          dataSource={data}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} / 총 ${total}개`,
          }}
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
