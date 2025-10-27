import React, { useState, useEffect } from 'react';
import { Card, Select, Row, Col, Typography, Button, Form, message, Collapse, Table, Tag, Space, Tabs, Input, Modal } from 'antd';
import { FileTextOutlined, DownloadOutlined, UserOutlined, PrinterOutlined, CheckCircleOutlined, SearchOutlined, FilterOutlined, EyeOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const DocumentIssuePage: React.FC = () => {
  const [selectedDocumentType, setSelectedDocumentType] = useState<string>('unified-application');
  const [documentCount] = useState<number>(3); // 생성될 서류 수
  const [filterForm] = Form.useForm();
  const [filteredPrintCustomers, setFilteredPrintCustomers] = useState<any[]>([]);
  const [isDocumentSetModalVisible, setIsDocumentSetModalVisible] = useState<boolean>(false);
  const [selectedCustomerForPreview, setSelectedCustomerForPreview] = useState<any>(null);
  const [selectedDocumentTypes, setSelectedDocumentTypes] = useState<string[]>([]);

  const documentTypes = [
    { value: 'unified-application', label: '통합신청서' },
    { value: 'residence-certificate', label: '거주증명서' },
    { value: 'income-certificate', label: '소득증명서' },
    { value: 'family-certificate', label: '가족관계증명서' },
  ];

  // 출력 가능한 서류 유형 목록
  const printableDocumentTypes = [
    { value: '전체 승인 서류', label: '전체 승인 서류' },
    { value: '통합신청서', label: '통합신청서' },
    { value: '여권사본', label: '여권사본' },
    { value: '사증발급확인서', label: '사증발급확인서' },
    { value: '재학증명서', label: '재학증명서' },
    { value: '거주지 서류', label: '거주지 서류' },
    { value: '재정유지확인서', label: '재정유지확인서' },
    { value: 'GKS 증명서', label: 'GKS 증명서' },
    { value: '유학경비보증', label: '유학경비보증' },
    { value: '등록금납입증명서', label: '등록금납입증명서' },
  ];

  // 샘플 고객 데이터 (실제로는 DB에서 가져올 데이터)
  const sampleCustomers = [
    { id: 1, name: '김철수', phone: '010-1234-5678', email: 'kim@example.com', address: '서울시 강남구 테헤란로 123', documentReady: false },
    { id: 2, name: '이영희', phone: '010-2345-6789', email: 'lee@example.com', address: '서울시 서초구 서초대로 456', documentReady: false },
    { id: 3, name: '박민수', phone: '010-3456-7890', email: 'park@example.com', address: '서울시 송파구 올림픽로 789', documentReady: false },
  ];

  // 출력 대상자 (통합신청서 제작 완료 + 출입국 연번 부여 완료)
  const readyForPrintCustomers = [
    { 
      id: 4, 
      name: '최지영', 
      studentId: '2024004',
      email: 'choi@example.com',
      university: '서울대학교',
      degreeType: '학위',
      visaType: 'D-2',
      documentType: '통합신청서',
      immigrationNumber: '2511_서울대학교_D-2_학위_0001',
      createdDate: '2024-01-20',
      documentReady: true,
      hasImmigrationNumber: true,
      documentsForPrint: [
        { name: '통합신청서', pages: 2, status: '승인' },
        { name: '여권사본', pages: 1, status: '승인' },
        { name: '사증발급확인서', pages: 1, status: '승인' },
        { name: '재학증명서', pages: 1, status: '승인' },
        { name: '거주지 서류', pages: 1, status: '승인' },
        { name: '재정유지확인서', pages: 1, status: '승인' },
        { name: 'GKS 증명서', pages: 1, status: '미승인' },
        { name: '유학경비보증', pages: 1, status: '승인' },
        { name: '등록금납입증명서', pages: 1, status: '승인' },
      ]
    },
    { 
      id: 7, 
      name: '김민지', 
      studentId: '2024007',
      email: 'kim.mj@example.com',
      university: '서울대학교',
      degreeType: '학위',
      visaType: 'D-2',
      documentType: '통합신청서',
      immigrationNumber: '2511_서울대학교_D-2_학위_0002',
      createdDate: '2024-01-17',
      documentReady: true,
      hasImmigrationNumber: true,
      documentsForPrint: [
        { name: '통합신청서', pages: 2, status: '승인' },
        { name: '여권사본', pages: 1, status: '승인' },
        { name: '사증발급확인서', pages: 1, status: '승인' },
        { name: '재학증명서', pages: 1, status: '승인' },
        { name: '거주지 서류', pages: 1, status: '승인' },
        { name: '재정유지확인서', pages: 1, status: '승인' },
        { name: 'GKS 증명서', pages: 1, status: '승인' },
        { name: '유학경비보증', pages: 1, status: '승인' },
        { name: '등록금납입증명서', pages: 1, status: '승인' },
      ]
    },
    { 
      id: 5, 
      name: '정수진', 
      studentId: '2024005',
      email: 'jung@example.com',
      university: '연세대학교',
      degreeType: '교환',
      visaType: 'D-2',
      documentType: '통합신청서',
      immigrationNumber: '2511_연세대학교_D-2_교환_0001',
      createdDate: '2024-01-19',
      documentReady: true,
      hasImmigrationNumber: true,
      documentsForPrint: [
        { name: '통합신청서', pages: 2, status: '승인' },
        { name: '여권사본', pages: 1, status: '승인' },
        { name: '사증발급확인서', pages: 1, status: '미승인' },
        { name: '재학증명서', pages: 1, status: '승인' },
        { name: '거주지 서류', pages: 1, status: '승인' },
        { name: '재정유지확인서', pages: 1, status: '승인' },
      ]
    },
    { 
      id: 8, 
      name: '박서준', 
      studentId: '2024008',
      email: 'park.sj@example.com',
      university: '연세대학교',
      degreeType: '학위',
      visaType: 'D-2',
      documentType: '통합신청서',
      immigrationNumber: '2511_연세대학교_D-2_학위_0001',
      createdDate: '2024-01-16',
      documentReady: true,
      hasImmigrationNumber: true,
      documentsForPrint: [
        { name: '통합신청서', pages: 2, status: '승인' },
        { name: '여권사본', pages: 1, status: '승인' },
        { name: '사증발급확인서', pages: 1, status: '승인' },
        { name: '재학증명서', pages: 1, status: '승인' },
        { name: '거주지 서류', pages: 1, status: '승인' },
        { name: '재정유지확인서', pages: 1, status: '승인' },
        { name: 'GKS 증명서', pages: 1, status: '승인' },
        { name: '유학경비보증', pages: 1, status: '승인' },
        { name: '등록금납입증명서', pages: 1, status: '승인' },
      ]
    },
    { 
      id: 6, 
      name: '한동민', 
      studentId: '2024006',
      email: 'han@example.com',
      university: '고려대학교',
      degreeType: '한국어연수',
      visaType: 'D-4',
      documentType: '통합신청서',
      immigrationNumber: '2511_고려대학교_D-4_한국어연수_0001',
      createdDate: '2024-01-18',
      documentReady: true,
      hasImmigrationNumber: true,
      documentsForPrint: [
        { name: '통합신청서', pages: 2, status: '승인' },
        { name: '여권사본', pages: 1, status: '승인' },
        { name: '사증발급확인서', pages: 1, status: '미승인' },
        { name: '재학증명서', pages: 1, status: '승인' },
        { name: '거주지 서류', pages: 1, status: '승인' },
        { name: '재정유지확인서', pages: 1, status: '승인' },
        { name: '유학경비보증', pages: 1, status: '승인' },
      ]
    },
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

  const handleDownloadAll = () => {
    message.success(`${readyForPrintCustomers.length}개의 서류를 다운로드합니다.`);
    // TODO: 실제 서류 일괄 다운로드 로직 구현
  };

  const handleViewDocumentSet = (customer: any) => {
    setSelectedCustomerForPreview(customer);
    setIsDocumentSetModalVisible(true);
  };

  // 초기 로드 시 모든 출력 대상자 표시
  useEffect(() => {
    setFilteredPrintCustomers(readyForPrintCustomers);
  }, []);

  // 필터 적용
  const handleFilterChange = () => {
    const filterValues = filterForm.getFieldsValue();
    
    let filtered = [...readyForPrintCustomers];

    // 검색어 필터 (이름, 학번, 이메일)
    if (filterValues.search) {
      const searchLower = filterValues.search.toLowerCase();
      filtered = filtered.filter(customer => 
        customer.name.toLowerCase().includes(searchLower) ||
        customer.studentId.toLowerCase().includes(searchLower) ||
        customer.email.toLowerCase().includes(searchLower)
      );
    }

    // 대학교 필터
    if (filterValues.university) {
      filtered = filtered.filter(customer => customer.university === filterValues.university);
    }

    // 학위구분 필터
    if (filterValues.degreeType) {
      filtered = filtered.filter(customer => customer.degreeType === filterValues.degreeType);
    }

    setFilteredPrintCustomers(filtered);
  };

  // 필터 초기화
  const handleResetFilter = () => {
    filterForm.resetFields();
    setSelectedDocumentTypes([]);
    setFilteredPrintCustomers(readyForPrintCustomers);
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>서류 생성 및 출력</Title>
      </div>

      <Tabs
        defaultActiveKey="create"
        items={[
          {
            key: 'create',
            label: (
              <span>
                <FileTextOutlined />
                서류 생성
              </span>
            ),
            children: (
              <div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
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
                                <Tag color="blue">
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
            ),
          },
          {
            key: 'print',
            label: (
              <span>
                <PrinterOutlined />
                출력 필요 ({readyForPrintCustomers.length})
              </span>
            ),
            children: (
              <div>
                {/* 필터 섹션 */}
                <Card size="small" style={{ marginBottom: '16px' }}>
                  <Form 
                    form={filterForm} 
                    layout="vertical"
                  >
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12} md={8} lg={6}>
                        <Form.Item name="search" style={{ margin: 0 }}>
                          <Input
                            placeholder="이름, 학번, 이메일로 검색"
                            prefix={<SearchOutlined />}
                            allowClear
                            onChange={handleFilterChange}
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={8} lg={5}>
                        <Form.Item name="university" style={{ margin: 0 }}>
                          <Select 
                            placeholder="대학교" 
                            allowClear 
                            onChange={handleFilterChange}
                          >
                            <Option value="서울대학교">서울대학교</Option>
                            <Option value="연세대학교">연세대학교</Option>
                            <Option value="고려대학교">고려대학교</Option>
                          </Select>
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12} md={8} lg={5}>
                        <Form.Item name="degreeType" style={{ margin: 0 }}>
                          <Select 
                            placeholder="학위구분" 
                            allowClear
                            onChange={handleFilterChange}
                          >
                            <Option value="학위">학위</Option>
                            <Option value="교환">교환</Option>
                            <Option value="한국어연수">한국어연수</Option>
                          </Select>
                        </Form.Item>
                      </Col>
                      <Col xs={24} lg={8}>
                        <Form.Item 
                          name="documentTypes" 
                          style={{ margin: 0 }}
                          label={
                            <Text type="secondary" style={{ fontSize: '12px' }}>
                              출력할 서류 유형 (다중 선택 가능)
                            </Text>
                          }
                        >
                          <Select
                            mode="multiple"
                            placeholder="전체 서류 출력"
                            allowClear
                            style={{ width: '100%' }}
                            value={selectedDocumentTypes}
                            onChange={(values) => {
                              // "전체 승인 서류" 선택 시 모든 서류 자동 선택
                              if (values.includes('전체 승인 서류')) {
                                const allDocs = printableDocumentTypes
                                  .filter(t => t.value !== '전체 승인 서류')
                                  .map(t => t.value);
                                setSelectedDocumentTypes(allDocs);
                              } else {
                                setSelectedDocumentTypes(values);
                              }
                              handleFilterChange();
                            }}
                          >
                            {printableDocumentTypes.map(type => (
                              <Option key={type.value} value={type.value}>
                                {type.label}
                              </Option>
                            ))}
                          </Select>
                        </Form.Item>
                      </Col>
                    </Row>
                    
                    <Row gutter={[16, 16]} style={{ marginTop: '8px' }}>
                      <Col xs={24} sm={12} md={8} lg={4}>
                        <Button 
                          icon={<FilterOutlined />} 
                          onClick={handleResetFilter}
                          style={{ width: '100%' }}
                        >
                          필터 초기화
                        </Button>
                      </Col>
                      <Col xs={24} lg={20}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <Text type="secondary">
                            {filteredPrintCustomers.length}명 / 총 {readyForPrintCustomers.length}명
                          </Text>
                          {selectedDocumentTypes.length > 0 && (
                            <Tag color="blue">
                              {selectedDocumentTypes.length}개 서류 유형 선택됨
                            </Tag>
                          )}
                        </div>
                      </Col>
                    </Row>
                  </Form>
                </Card>

                {/* 출력 대상자 목록 */}
                <Card 
                  title={
                    <span>
                      <CheckCircleOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
                      출력 대상자 목록
                    </span>
                  }
                  size="small"
                  extra={
                    <Space>
                      {selectedDocumentTypes.length > 0 && (
                        <Text type="secondary" style={{ fontSize: '13px' }}>
                          {selectedDocumentTypes.join(', ')}
                        </Text>
                      )}
                      <Button 
                        type="primary" 
                        icon={<DownloadOutlined />}
                        onClick={handleDownloadAll}
                        disabled={filteredPrintCustomers.length === 0}
                      >
                        {selectedDocumentTypes.length > 0 
                          ? `선택 서류 다운로드 (${filteredPrintCustomers.length}명)`
                          : `전체 다운로드 (${filteredPrintCustomers.length}명)`
                        }
                      </Button>
                    </Space>
                  }
                >
                  <div style={{ marginBottom: '16px' }}>
                    <Text type="secondary">
                      통합신청서 제작이 완료되고 출입국 연번이 부여된 사용자 목록입니다. 필터를 사용하여 특정 인원을 검색할 수 있습니다.
                    </Text>
                  </div>

                  <Table
                    dataSource={filteredPrintCustomers}
                    rowKey="id"
                    pagination={{
                      pageSize: 10,
                      showSizeChanger: true,
                      showTotal: (total) => `총 ${total}명`,
                    }}
                    columns={[
                      {
                        title: '출입국 연번',
                        dataIndex: 'immigrationNumber',
                        key: 'immigrationNumber',
                        width: 240,
                        render: (text: string) => (
                          <Text style={{ fontSize: '12px' }}>{text}</Text>
                        ),
                      },
                      {
                        title: '이름',
                        dataIndex: 'name',
                        key: 'name',
                        width: 100,
                        render: (text: string) => (
                          <Space>
                            <UserOutlined />
                            <Text strong>{text}</Text>
                          </Space>
                        ),
                      },
                      {
                        title: '이메일',
                        dataIndex: 'email',
                        key: 'email',
                        width: 180,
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
                          let color = '#1890ff'; // 파랑
                          if (type === '교환') color = '#52c41a'; // 초록
                          else if (type === '한국어연수') color = '#fa8c16'; // 주황
                          
                          return <Text style={{ color, fontWeight: 500 }}>{type}</Text>;
                        },
                      },
                      {
                        title: '액션',
                        key: 'action',
                        width: 140,
                        fixed: 'right' as const,
                        render: (record: any) => (
                          <Space size="small">
                            <Button 
                              size="small"
                              icon={<EyeOutlined />}
                              onClick={() => handleViewDocumentSet(record)}
                            >
                              서류 보기
                            </Button>
                          </Space>
                        ),
                      },
                    ]}
                    scroll={{ x: 1200 }}
                  />

                  <div style={{ 
                    marginTop: '16px', 
                    padding: '12px', 
                    background: '#f0f9ff', 
                    borderRadius: '4px',
                    border: '1px solid #91d5ff'
                  }}>
                    <Text type="secondary">
                      💡 <Text strong>팁:</Text> 전체 다운로드 시 모든 서류가 ZIP 파일로 압축되어 다운로드됩니다.
                    </Text>
                  </div>
                </Card>
              </div>
            ),
          },
        ]}
      />

      {/* 출력될 서류 세트 모달 */}
      <Modal
        title={
          selectedCustomerForPreview && (
            <div>
              <Text strong>{selectedCustomerForPreview.name}</Text>
              <Text type="secondary" style={{ marginLeft: '8px', fontSize: '13px' }}>
                ({selectedCustomerForPreview.immigrationNumber})
              </Text>
            </div>
          )
        }
        open={isDocumentSetModalVisible}
        onCancel={() => setIsDocumentSetModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsDocumentSetModalVisible(false)}>
            닫기
          </Button>,
          <Button 
            key="download" 
            type="primary" 
            icon={<DownloadOutlined />}
            onClick={() => {
              if (selectedCustomerForPreview) {
                message.success(`${selectedCustomerForPreview.name}의 서류 세트를 다운로드합니다.`);
                setIsDocumentSetModalVisible(false);
              }
            }}
          >
            다운로드
          </Button>
        ]}
        width={600}
      >
        {selectedCustomerForPreview && (
          <div>
            <div style={{ marginBottom: '16px' }}>
              <Text type="secondary">
                이 학생에게 출력될 서류 목록입니다.
                {selectedDocumentTypes.length > 0 && (
                  <span style={{ color: '#1890ff', fontWeight: 500 }}>
                    {' '}(선택된 서류만 표시)
                  </span>
                )}
              </Text>
            </div>

            <Table
              dataSource={
                (() => {
                  let docs = selectedCustomerForPreview.documentsForPrint;
                  
                  // 승인된 서류만 필터링
                  docs = docs.filter((doc: any) => doc.status === '승인');
                  
                  // 서류 유형 선택이 있으면 추가 필터링
                  if (selectedDocumentTypes.length > 0) {
                    docs = docs.filter((doc: any) => 
                      selectedDocumentTypes.includes(doc.name)
                    );
                  }
                  
                  return docs;
                })()
              }
              pagination={false}
              rowKey="name"
              size="small"
              columns={[
                {
                  title: '서류명',
                  dataIndex: 'name',
                  key: 'name',
                  render: (text: string, record: any) => (
                    <Space>
                      <FileTextOutlined style={{ color: '#1890ff' }} />
                      <Text strong>{text}</Text>
                      {record.status === '승인' && (
                        <CheckCircleOutlined style={{ fontSize: '12px', color: '#52c41a' }} />
                      )}
                    </Space>
                  ),
                },
                {
                  title: '페이지 수',
                  dataIndex: 'pages',
                  key: 'pages',
                  width: 100,
                  align: 'center' as const,
                  render: (pages: number) => (
                    <Tag color="blue">{pages}페이지</Tag>
                  ),
                },
              ]}
              summary={(data) => {
                const totalPages = data.reduce((sum, item: any) => sum + item.pages, 0);
                return (
                  <Table.Summary>
                    <Table.Summary.Row>
                      <Table.Summary.Cell index={0}>
                        <Text strong>총계</Text>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={1} align="center">
                        <Text strong>
                          {totalPages}페이지
                        </Text>
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  </Table.Summary>
                );
              }}
            />

            <div style={{ 
              marginTop: '16px',
              padding: '12px',
              background: '#e6f7ff',
              borderRadius: '4px',
              border: '1px solid #91d5ff'
            }}>
              <Text type="secondary" style={{ fontSize: '13px' }}>
                💡 출력 시 위 서류들이 하나의 세트로 출력됩니다. (승인된 서류만 포함)
              </Text>
            </div>
            
            {/* 미승인 서류 안내 */}
            {selectedCustomerForPreview.documentsForPrint.some((doc: any) => doc.status === '미승인') && (
              <div style={{ 
                marginTop: '12px',
                padding: '12px',
                background: '#fff7e6',
                borderRadius: '4px',
                border: '1px solid #ffd591'
              }}>
                <Text type="warning" style={{ fontSize: '13px' }}>
                  ⚠️ 일부 서류가 미승인 상태로 출력에서 제외됩니다.
                  {selectedCustomerForPreview.documentsForPrint
                    .filter((doc: any) => doc.status === '미승인')
                    .map((doc: any, idx: number) => (
                      <span key={idx}>
                        {idx === 0 ? ' (' : ', '}
                        {doc.name}
                      </span>
                    ))
                  })
                </Text>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DocumentIssuePage;
