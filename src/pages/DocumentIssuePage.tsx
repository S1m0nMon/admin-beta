import React, { useState } from 'react';
import { Card, Select, Row, Col, Typography, Button, Form, message, Collapse, Table, Tag, Space } from 'antd';
import { FileTextOutlined, DownloadOutlined, UserOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const DocumentIssuePage: React.FC = () => {
  const [selectedDocumentType, setSelectedDocumentType] = useState<string>('unified-application');
  const [documentCount, setDocumentCount] = useState<number>(3); // 생성될 서류 수

  const documentTypes = [
    { value: 'unified-application', label: '통합신청서' },
    { value: 'residence-certificate', label: '거주증명서' },
    { value: 'income-certificate', label: '소득증명서' },
    { value: 'family-certificate', label: '가족관계증명서' },
  ];

  // 샘플 고객 데이터 (실제로는 DB에서 가져올 데이터)
  const sampleCustomers = [
    { id: 1, name: '김철수', phone: '010-1234-5678', email: 'kim@example.com', address: '서울시 강남구 테헤란로 123' },
    { id: 2, name: '이영희', phone: '010-2345-6789', email: 'lee@example.com', address: '서울시 서초구 서초대로 456' },
    { id: 3, name: '박민수', phone: '010-3456-7890', email: 'park@example.com', address: '서울시 송파구 올림픽로 789' },
  ];

  const handleDocumentTypeChange = (value: string) => {
    setSelectedDocumentType(value);
  };

  const handleGenerateDocument = () => {
    message.success(`${documentCount}개의 서류가 생성되었습니다.`);
    // TODO: 실제 서류 생성 로직 구현
  };

  const handleDownload = () => {
    message.info('다운로드가 시작됩니다.');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <Title level={2}>행정 서류 발급</Title>
        <Button type="primary" icon={<FileTextOutlined />} onClick={handleGenerateDocument}>
          서류 생성
        </Button>
      </div>

      <Row gutter={[24, 24]}>
        {/* 서류 설정 */}
        <Col xs={24} lg={6}>
          <Card title="서류 설정" size="small">
            <Form layout="vertical">
              <Form.Item label="서류 유형" required>
                <Select
                  value={selectedDocumentType}
                  onChange={handleDocumentTypeChange}
                  style={{ width: '100%' }}
                >
                  {documentTypes.map(type => (
                    <Option key={type.value} value={type.value}>
                      {type.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Form>
            
            {/* 생성 대상자 섹션 */}
            <div style={{ marginTop: '16px' }}>
              <Collapse
                size="small"
                items={[
                  {
                    key: 'target-customers',
                    label: (
                      <span>
                        <UserOutlined style={{ marginRight: '8px' }} />
                        생성 대상자 ({sampleCustomers.length}명)
                      </span>
                    ),
                    children: (
                      <div>
                        <Table
                          size="small"
                          dataSource={sampleCustomers}
                          pagination={false}
                          showHeader={false}
                          rowKey="id"
                          columns={[
                            {
                              title: '이름',
                              dataIndex: 'name',
                              key: 'name',
                              render: (text) => (
                                <Space>
                                  <UserOutlined />
                                  {text}
                                </Space>
                              ),
                            },
                            {
                              title: '상태',
                              key: 'status',
                              render: () => (
                                <Tag color="blue" size="small">
                                  대상
                                </Tag>
                              ),
                            },
                          ]}
                        />
                        <div style={{ marginTop: '8px', fontSize: '12px', color: '#8c8c8c' }}>
                          총 {sampleCustomers.length}명의 고객이 서류 생성 대상입니다.
                        </div>
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          </Card>
        </Col>

        {/* 서류 미리보기 영역 */}
        <Col xs={24} lg={18}>
          <Card 
            title={`${documentTypes.find(type => type.value === selectedDocumentType)?.label} 미리보기 (총 ${documentCount}매)`}
            size="small"
            extra={
              <Button icon={<DownloadOutlined />} onClick={handleDownload}>
                다운로드
              </Button>
            }
          >
            <div style={{ 
              maxHeight: '600px', 
              overflowY: 'auto',
              border: '1px solid #d9d9d9', 
              borderRadius: '8px',
              padding: '24px',
              background: '#fff'
            }}>
              {selectedDocumentType === 'unified-application' && (
                <div>
                  {sampleCustomers.map((customer, index) => (
                    <div key={customer.id} style={{ 
                      marginBottom: index < sampleCustomers.length - 1 ? '24px' : '0',
                      textAlign: 'center'
                    }}>
                      <img 
                        src="/통합신청서 양식.png" 
                        alt={`통합신청서 양식 - ${customer.name}`}
                        style={{ 
                          width: '100%', 
                          height: 'auto',
                          maxHeight: '500px',
                          objectFit: 'contain',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px'
                        }}
                      />
                      <div style={{ marginTop: '8px', fontSize: '14px', color: '#666' }}>
                        {customer.name} - APP-2024-{String(index + 1).padStart(3, '0')}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selectedDocumentType !== 'unified-application' && (
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  height: '400px',
                  color: '#8c8c8c'
                }}>
                  <div style={{ textAlign: 'center' }}>
                    <FileTextOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                    <div>
                      <Text type="secondary" style={{ fontSize: '16px' }}>
                        {documentTypes.find(type => type.value === selectedDocumentType)?.label} 양식
                      </Text>
                      <br />
                      <Text type="secondary">
                        해당 서류의 양식이 여기에 표시됩니다.
                      </Text>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DocumentIssuePage;
