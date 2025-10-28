import React, { useState, useEffect } from 'react';
import { Card, Select, Row, Col, Typography, Button, Form, message, Table, Tag, Space, Input, Modal, Tooltip, Spin } from 'antd';
import { FileTextOutlined, DownloadOutlined, UserOutlined, CheckCircleOutlined, SearchOutlined, FilterOutlined, EyeOutlined } from '@ant-design/icons';
import Papa from 'papaparse';

const { Title, Text } = Typography;
const { Option } = Select;

const DocumentIssuePage: React.FC = () => {
  const [filterForm] = Form.useForm();
  const [loading, setLoading] = useState<boolean>(true);
  const [readyForPrintCustomers, setReadyForPrintCustomers] = useState<any[]>([]);
  const [filteredPrintCustomers, setFilteredPrintCustomers] = useState<any[]>([]);
  const [isDocumentSetModalVisible, setIsDocumentSetModalVisible] = useState<boolean>(false);
  const [selectedCustomerForPreview, setSelectedCustomerForPreview] = useState<any>(null);
  const [selectedDocumentTypes, setSelectedDocumentTypes] = useState<string[]>([]);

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

  // CSV에서 출력 대상자 로드
  useEffect(() => {
    setLoading(true);
    fetch('/sample-users.csv')
      .then(response => response.text())
      .then(csvText => {
        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const users = results.data as any[];
            
            // 출입국 연번이 있는 사용자만 필터링
            const printUsers = users
              .filter((user: any) => user.immigrationNumber)
              .map((user: any) => ({
                id: user.id,
                name: user.name,
                studentId: user.studentId,
                email: user.email,
                university: user.university,
                degreeType: user.degreeType,
                immigrationNumber: user.immigrationNumber,
                receiptNumber: user.receiptNumber,
                missingFields: [],  // TODO: CSV에서 로드하거나 자동 계산
                documentsForPrint: [
                  { name: '통합신청서', pages: 2, status: '승인' },
                  { name: '여권사본', pages: 1, status: '승인' },
                  { name: '사증발급확인서', pages: 1, status: '승인' },
                  { name: '재학증명서', pages: 1, status: '승인' },
                  { name: '거주지 서류', pages: 1, status: '승인' },
                  { name: '재정유지확인서', pages: 1, status: '승인' },
                  { name: 'GKS 증명서', pages: 1, status: user.receiptNumber ? '승인' : '미승인' },
                  { name: '유학경비보증', pages: 1, status: '승인' },
                  { name: '등록금납입증명서', pages: 1, status: '승인' },
                ]
              }));
            
            setReadyForPrintCustomers(printUsers);
            setFilteredPrintCustomers(printUsers);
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

  // 기존 하드코딩 데이터 (더 이상 사용 안함)
  const _oldData = [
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
      missingFields: [],  // 통합신청서 미비 항목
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
      missingFields: [],  // 통합신청서 완성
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
      missingFields: ['주소'],  // 통합신청서 미비 항목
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
      missingFields: [],  // 통합신청서 완성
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
      missingFields: ['관납료 영수번호'],  // 통합신청서 미비 항목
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

  const handleDownloadAll = () => {
    message.success(`${readyForPrintCustomers.length}개의 서류를 다운로드합니다.`);
    // TODO: 실제 서류 일괄 다운로드 로직 구현
  };

  const handleViewDocumentSet = (customer: any) => {
    setSelectedCustomerForPreview(customer);
    setIsDocumentSetModalVisible(true);
  };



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

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <Spin size="large" tip="출력 대상자 정보를 불러오는 중..." />
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>서류 출력</Title>
        <Text type="secondary">
          출입국 연번이 부여된 학생들의 서류를 출력할 수 있습니다. (CSV 데이터: {readyForPrintCustomers.length}명)
        </Text>
      </div>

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
                      <Col xs={24} sm={12} md={8} lg={4}>
                        <div style={{ paddingTop: selectedDocumentTypes.length > 0 ? '22px' : '0' }}>
                          <Button 
                            icon={<FilterOutlined />} 
                            onClick={handleResetFilter}
                            style={{ width: '100%' }}
                          >
                            필터 초기화
                          </Button>
                        </div>
                      </Col>
                    </Row>
                    
                    {selectedDocumentTypes.length > 0 && (
                      <Row style={{ marginTop: '8px' }}>
                        <Col span={24}>
                          <Tag color="blue">
                            {selectedDocumentTypes.length}개 서류 유형 선택됨: {selectedDocumentTypes.join(', ')}
                          </Tag>
                        </Col>
                      </Row>
                    )}
                  </Form>
                </Card>

                {/* 출력 대상자 목록 */}
                <Card 
                  title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircleOutlined style={{ color: '#52c41a' }} />
                      <Text strong>출력 대상자 목록</Text>
                      <Tag color="green">{filteredPrintCustomers.length}명</Tag>
                    </div>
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
                      출입국 연번이 부여된 사용자 목록입니다. 필터를 사용하여 특정 인원을 검색할 수 있습니다.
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
                        title: '승인 서류',
                        key: 'approvedDocs',
                        width: 100,
                        align: 'center' as const,
                        render: (_: any, record: any) => {
                          const approvedDocs = record.documentsForPrint.filter((d: any) => d.status === '승인');
                          const count = approvedDocs.length;
                          
                          if (count === 0) {
                            return <Text type="secondary">-</Text>;
                          }
                          
                          return (
                            <Tooltip 
                              title={
                                <div>
                                  <div style={{ marginBottom: '4px', fontWeight: 'bold' }}>승인된 서류:</div>
                                  {approvedDocs.map((doc: any, idx: number) => (
                                    <div key={idx}>• {doc.name}</div>
                                  ))}
                                </div>
                              }
                            >
                              <Tag color="success" style={{ cursor: 'pointer' }}>
                                {count}건
                              </Tag>
                            </Tooltip>
                          );
                        },
                      },
                      {
                        title: '미승인 서류',
                        key: 'unapprovedDocs',
                        width: 100,
                        align: 'center' as const,
                        render: (_: any, record: any) => {
                          const unapprovedDocs = record.documentsForPrint.filter((d: any) => d.status === '미승인');
                          const count = unapprovedDocs.length;
                          
                          if (count === 0) {
                            return <Text type="secondary">-</Text>;
                          }
                          
                          return (
                            <Tooltip 
                              title={
                                <div>
                                  <div style={{ marginBottom: '4px', fontWeight: 'bold' }}>미승인 서류:</div>
                                  {unapprovedDocs.map((doc: any, idx: number) => (
                                    <div key={idx}>• {doc.name}</div>
                                  ))}
                                </div>
                              }
                            >
                              <Tag color="error" style={{ cursor: 'pointer' }}>
                                {count}건
                              </Tag>
                            </Tooltip>
                          );
                        },
                      },
                      {
                        title: '통합신청서',
                        key: 'applicationForm',
                        width: 120,
                        align: 'center' as const,
                        render: (_: any, record: any) => {
                          if (record.missingFields && record.missingFields.length > 0) {
                            return (
                              <Tooltip title={`미비 항목: ${record.missingFields.join(', ')}`}>
                                <Tag color="warning">미비</Tag>
                              </Tooltip>
                            );
                          }
                          return <Tag color="success">완성</Tag>;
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
                      💡 <Text strong>고민:</Text> PDF 파일로 다운로드하는 게 편할까요? ZIP 파일로 압축해서 다운로드 하는 게 편할까요?
                    </Text>
                  </div>
                </Card>
              </div>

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
