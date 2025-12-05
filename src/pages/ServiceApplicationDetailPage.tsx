import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Typography, Card, Button, Tabs, Row, Col, Space, Tag, Divider, Input, Upload, Image, Badge, List, Checkbox, Modal, message } from 'antd';
import { FileTextOutlined, CopyOutlined, EyeOutlined, PlusOutlined, DeleteOutlined, DownloadOutlined, CloseOutlined, SearchOutlined } from '@ant-design/icons';
import type { TabsProps } from 'antd';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Dragger } = Upload;

interface DocumentItem {
    id: number;
    name: string;
    status: 'submitted' | 'pending' | 'approved' | 'rejected' | 'requested';
    imageUrl?: string;
}

interface SupplementalDocRequest {
    id: number;
    docType: string;
    reason: string;
    status: 'pending' | 'submitted' | 'approved' | 'rejected';
    requestDate: string;
    submittedDate: string | null;
    fileUrl: string | null;
    supplementalType: '출입국 보완' | '하다시 보완';
}

const ServiceApplicationDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<string>('application');
    const [documentTab, setDocumentTab] = useState<string>('all');
    const [remark, setRemark] = useState<string>('');
    const [isTypeSelectionModalOpen, setIsTypeSelectionModalOpen] = useState<boolean>(false);
    const [isRequestModalOpen, setIsRequestModalOpen] = useState<boolean>(false);
    const [selectedSupplementalType, setSelectedSupplementalType] = useState<'출입국 보완' | '하다시 보완' | null>(null);
    const [selectedDocTypes, setSelectedDocTypes] = useState<string[]>([]);
    const [requestReasons, setRequestReasons] = useState<Record<string, string>>({});

    // Mock data
    const applicationData = {
        id: id || '1093',
        name: 'HONG GILSOON',
        email: 'hye246@test.com',
        phone: '-',
        passportName: 'HONG GILSOON',
        birthDate: '1987-02-01',
        gender: '-',
        countryCode: 'FRA',
        passportNumber: 'M123A4567',
        passportExpiry: '-',
        passportIssue: '-',
        arcName: '-',
        arcNumber: '-',
        arcIssueDate: '-',
        arcExpiryDate: '2027-01-01',
        address: '-',
        university: '테스트용',
        degreeType: '학위',
        studentId: '-',
        serialNumber: '-',
        feePaymentDate: '-',
        applicationSerial: '-',
        receiptNumber: '-',
    };

    const documents: DocumentItem[] = [
        { id: 7151, name: '여권', status: 'submitted', imageUrl: 'https://image.hirevisa.com/hire-visa-document-qa/users/2757/passport/여권 샘플-2360c11f.jpg' },
        { id: 7152, name: '사증', status: 'pending' },
        { id: 7153, name: '재학증명서', status: 'pending' },
        { id: 7154, name: '서명', status: 'submitted', imageUrl: 'https://image.hirevisa.com/hire-diversity/staging/user/2757/docs/signature/SIGNATURE_1764590260421.png' },
        { id: 7155, name: '증명사진', status: 'requested' },
        { id: 7156, name: '거주지', status: 'requested' },
    ];

    // Supplemental document types with mapping to existing document names
    const supplementalDocTypes = [
        { id: 1, name: '여권 사본', nameEn: 'Passport Copy', relatedDocName: '여권' },
        { id: 2, name: '비자 사본', nameEn: 'Visa Copy', relatedDocName: '사증' },
        { id: 3, name: '재학증명서', nameEn: 'Enrollment Certificate', relatedDocName: '재학증명서' },
        { id: 4, name: '성적증명서', nameEn: 'Transcript', relatedDocName: '성적증명서' },
        { id: 5, name: '재정증명서', nameEn: 'Financial Statement', relatedDocName: '재정증명서' },
        { id: 6, name: '건강진단서', nameEn: 'Health Certificate', relatedDocName: '건강진단서' },
        { id: 7, name: '범죄경력증명서', nameEn: 'Criminal Record', relatedDocName: '범죄경력증명서' },
        { id: 8, name: '거주지 증명서', nameEn: 'Residence Proof', relatedDocName: '거주지' },
        { id: 9, name: '보험증서', nameEn: 'Insurance Certificate', relatedDocName: '보험증서' },
        { id: 10, name: '기타', nameEn: 'Others', relatedDocName: '기타' },
    ];

    // Requested supplemental documents (mock data)
    const [requestedSupplementalDocs, setRequestedSupplementalDocs] = useState<SupplementalDocRequest[]>([
        { id: 1, docType: '여권 사본', reason: '여권 만료일이 명확하지 않습니다.', status: 'pending', requestDate: '2024-11-25', submittedDate: null, fileUrl: null, supplementalType: '출입국 보완' },
        { id: 2, docType: '재학증명서', reason: '최신 재학증명서가 필요합니다.', status: 'submitted', requestDate: '2024-11-20', submittedDate: '2024-11-28', fileUrl: 'https://example.com/doc.pdf', supplementalType: '하다시 보완' },
    ]);

    const [currentDocType, setCurrentDocType] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState<string>('');

    const getStatusTag = (status: string) => {
        const statusMap: Record<string, { color: string; text: string }> = {
            submitted: { color: 'blue', text: '제출' },
            pending: { color: 'geekblue', text: '업로드 대기' },
            approved: { color: 'green', text: '승인' },
            rejected: { color: 'red', text: '반려' },
            requested: { color: 'gold', text: '요청' },
        };
        const config = statusMap[status] || { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
    };

    const getDocumentCounts = () => {
        return {
            all: documents.length,
            approved: documents.filter(d => d.status === 'approved').length,
            submitted: documents.filter(d => d.status === 'submitted').length,
            rejected: documents.filter(d => d.status === 'rejected').length,
            requested: documents.filter(d => d.status === 'requested').length,
        };
    };

    const counts = getDocumentCounts();

    const filteredDocuments = documentTab === 'all'
        ? documents
        : documents.filter(d => d.status === documentTab);

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
    };

    const handleDocTypeSelect = (docTypeName: string) => {
        setCurrentDocType(docTypeName);
        if (!selectedDocTypes.includes(docTypeName)) {
            setSelectedDocTypes([...selectedDocTypes, docTypeName]);
        }
    };

    const handleReasonChange = (docTypeName: string, reason: string) => {
        setRequestReasons({
            ...requestReasons,
            [docTypeName]: reason,
        });
    };

    const handleSubmitRequest = () => {
        const docsToSubmit = selectedDocTypes.filter(docType => requestReasons[docType]?.trim());

        if (docsToSubmit.length === 0) {
            message.error('요청할 서류의 사유를 입력해주세요.');
            return;
        }

        if (!selectedSupplementalType) {
            message.error('보완 유형을 선택해주세요.');
            return;
        }

        const newRequests = docsToSubmit.map((docType, index) => ({
            id: requestedSupplementalDocs.length + index + 1,
            docType,
            reason: requestReasons[docType],
            status: 'pending' as const,
            requestDate: new Date().toISOString().split('T')[0],
            submittedDate: null,
            fileUrl: null,
            supplementalType: selectedSupplementalType,
        }));

        setRequestedSupplementalDocs([...requestedSupplementalDocs, ...newRequests]);
        setIsRequestModalOpen(false);
        setSelectedDocTypes([]);
        setRequestReasons({});
        setCurrentDocType(null);
        setSelectedSupplementalType(null);
        message.success('보완 서류 요청이 완료되었습니다.');
    };

    const handleDeleteRequest = (docId: number) => {
        setRequestedSupplementalDocs(requestedSupplementalDocs.filter(doc => doc.id !== docId));
        message.success('요청이 삭제되었습니다.');
    };

    const uploadProps = {
        name: 'file',
        multiple: false,
        accept: '.pdf,.png,.jpg,.jpeg,.gif',
        beforeUpload: () => false,
    };

    const InfoField: React.FC<{ label: string; value: string; copyable?: boolean }> = ({ label, value, copyable }) => (
        <Col xs={24} sm={6} md={6} lg={6}>
            <Space direction="vertical" size={2} style={{ width: '100%' }}>
                <Text type="secondary">{label}</Text>
                {value === '-' ? (
                    <Text type="secondary">-</Text>
                ) : (
                    <Text strong>
                        {value}
                        {copyable && (
                            <Button
                                type="text"
                                size="small"
                                icon={<CopyOutlined />}
                                onClick={() => handleCopy(value)}
                                style={{ marginLeft: 4 }}
                            />
                        )}
                    </Text>
                )}
            </Space>
        </Col>
    );

    const InfoSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
        <>
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text strong>{title}</Text>
                    <Button size="small">수정</Button>
                </div>
                <Row gutter={[4, 4]}>{children}</Row>
            </Space>
            <Divider />
        </>
    );

    const documentTabItems: TabsProps['items'] = [
        {
            key: 'all',
            label: (
                <Space size="small">
                    <Text strong>전체</Text>
                    <Badge count={counts.all} color="geekblue" />
                </Space>
            ),
        },
        {
            key: 'approved',
            label: (
                <Space size="small">
                    <Text strong>승인</Text>
                    <Badge count={counts.approved} color="green" />
                </Space>
            ),
        },
        {
            key: 'submitted',
            label: (
                <Space size="small">
                    <Text strong>검토중</Text>
                    <Badge count={counts.submitted} color="blue" />
                </Space>
            ),
        },
        {
            key: 'rejected',
            label: (
                <Space size="small">
                    <Text strong>보완요청</Text>
                    <Badge count={counts.rejected} color="red" />
                </Space>
            ),
        },
        {
            key: 'requested',
            label: (
                <Space size="small">
                    <Text strong>제출대기</Text>
                    <Badge count={counts.requested} color="gold" />
                </Space>
            ),
        },
        {
            key: 'additional-request',
            label: <Text strong>추가 요청</Text>,
        },
    ];

    const mainTabItems: TabsProps['items'] = [
        {
            key: 'application',
            label: '신청 정보',
            children: (
                <Row gutter={4}>
                    <Col xs={24} md={12}>
                        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                            <Card size="small">
                                <Space direction="vertical" size="small" style={{ width: '100%' }}>
                                    <InfoSection title="기본 정보">
                                        <InfoField label="전화번호" value={applicationData.phone} />
                                        <InfoField label="이메일" value={applicationData.email} copyable />
                                    </InfoSection>

                                    <InfoSection title="여권 정보">
                                        <InfoField label="이름" value={applicationData.passportName} copyable />
                                        <InfoField label="생년월일" value={applicationData.birthDate} copyable />
                                        <InfoField label="성별" value={applicationData.gender} />
                                        <InfoField label="국가코드" value={applicationData.countryCode} copyable />
                                        <InfoField label="여권번호" value={applicationData.passportNumber} copyable />
                                        <InfoField label="여권만료일" value={applicationData.passportExpiry} />
                                        <InfoField label="여권발급일" value={applicationData.passportIssue} />
                                    </InfoSection>

                                    <InfoSection title="외국인등록증 정보">
                                        <InfoField label="외국인등록증상 이름" value={applicationData.arcName} />
                                        <InfoField label="외국인등록번호" value={applicationData.arcNumber} />
                                        <InfoField label="발급일" value={applicationData.arcIssueDate} />
                                        <InfoField label="체류만료일" value={applicationData.arcExpiryDate} copyable />
                                    </InfoSection>

                                    <InfoSection title="주소 정보">
                                        <Col span={24}>
                                            <Space direction="vertical" size={2} style={{ width: '100%' }}>
                                                <Text type="secondary">주소</Text>
                                                <Text type="secondary">-</Text>
                                            </Space>
                                        </Col>
                                    </InfoSection>

                                    <InfoSection title="대학교 정보">
                                        <InfoField label="대학교" value={applicationData.university} copyable />
                                        <InfoField label="학위구분" value={applicationData.degreeType} copyable />
                                        <InfoField label="학번" value={applicationData.studentId} />
                                    </InfoSection>

                                    <InfoSection title="출입국 연번 정보">
                                        <Col span={24}>
                                            <Space direction="vertical" size={2} style={{ width: '100%' }}>
                                                <Text type="secondary">출입국 연번</Text>
                                                <Text type="secondary">-</Text>
                                            </Space>
                                        </Col>
                                    </InfoSection>

                                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Text strong>출입국 신청 정보</Text>
                                            <Button size="small">수정</Button>
                                        </div>
                                        <Row gutter={[4, 4]}>
                                            <InfoField label="관납료 납입일" value={applicationData.feePaymentDate} />
                                            <InfoField label="일련번호" value={applicationData.applicationSerial} />
                                            <InfoField label="영수번호" value={applicationData.receiptNumber} />
                                        </Row>
                                    </Space>
                                </Space>
                            </Card>

                            <Card size="small" title="비고 (권한이 필요합니다.)">
                                <Space direction="vertical" size="small" style={{ width: '100%' }}>
                                    <TextArea
                                        rows={4}
                                        placeholder="비고를 입력해주세요."
                                        maxLength={500}
                                        showCount
                                        value={remark}
                                        onChange={(e) => setRemark(e.target.value)}
                                    />
                                    <Button type="primary" block disabled={!remark.trim()}>
                                        저장
                                    </Button>
                                </Space>
                            </Card>
                        </Space>
                    </Col>

                    <Col xs={24} md={12}>
                        <Card
                            size="small"
                            title={
                                <Space size="small">
                                    <FileTextOutlined />
                                    <Text strong>제출 서류 검토 상태</Text>
                                    <Badge count={counts.all} color="geekblue" />
                                </Space>
                            }
                        >
                            <Space direction="vertical" size="small" style={{ width: '100%' }}>
                                <Tabs
                                    type="card"
                                    activeKey={documentTab}
                                    onChange={setDocumentTab}
                                    items={documentTabItems}
                                />

                                <Space direction="vertical" size="small" style={{ width: '100%' }}>
                                    {filteredDocuments.map((doc) => (
                                        <Card
                                            key={doc.id}
                                            size="small"
                                            title={
                                                <Space size="small">
                                                    <Text strong>{doc.name}</Text>
                                                    <Text type="secondary">문서 ID: {doc.id}</Text>
                                                </Space>
                                            }
                                            extra={getStatusTag(doc.status)}
                                        >
                                            <Space direction="vertical" size="small" style={{ width: '100%' }}>
                                                {doc.imageUrl && (
                                                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                                                        <Text>제출된 서류</Text>
                                                        <Space size="small">
                                                            <div style={{ width: 160 }}>
                                                                <Image
                                                                    src={doc.imageUrl}
                                                                    alt={`${doc.name} 샘플.jpg`}
                                                                    preview={{
                                                                        mask: (
                                                                            <Space direction="vertical" align="center">
                                                                                <EyeOutlined />
                                                                                <span>미리보기</span>
                                                                            </Space>
                                                                        ),
                                                                    }}
                                                                />
                                                            </div>
                                                        </Space>
                                                    </Space>
                                                )}

                                                <Space direction="vertical" size="small" style={{ width: '100%' }}>
                                                    <Text strong>파일 업로드</Text>
                                                    <Dragger {...uploadProps} style={{ border: '1px dashed #d9d9d9', borderRadius: 8, padding: 16 }}>
                                                        <Space direction="vertical" size="small" align="center" style={{ width: '100%' }}>
                                                            <Text type="secondary">파일을 드래그 앤 드롭하거나 클릭하여 선택하세요</Text>
                                                            <Text type="secondary">지원 형식: PDF, PNG, JPG, JPEG, GIF</Text>
                                                        </Space>
                                                    </Dragger>
                                                </Space>
                                            </Space>
                                        </Card>
                                    ))}
                                </Space>
                            </Space>
                        </Card>
                    </Col>
                </Row>
            ),
        },
        {
            key: 'document-history',
            label: '서류 검토 이력',
            children: (
                <div style={{ padding: '40px 0', textAlign: 'center' }}>
                    <Text type="secondary">서류 검토 이력이 없습니다.</Text>
                </div>
            ),
        },
        {
            key: 'supplemental-documents',
            label: '이미 승인된 서류에 대한 관리',
            children: (
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                    <Card size="small">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Space direction="vertical" size={4}>
                                <Text strong>출입국 보완 서류 요청</Text>
                                <Text type="secondary">필요한 보완 서류를 요청할 수 있습니다.</Text>
                            </Space>
                            <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsTypeSelectionModalOpen(true)}>
                                보완 서류 요청
                            </Button>
                        </div>
                    </Card>

                    <Card size="small" title={<Text strong>요청한 보완 서류 목록</Text>}>
                        {requestedSupplementalDocs.length === 0 ? (
                            <div style={{ padding: '40px 0', textAlign: 'center' }}>
                                <Text type="secondary">요청한 보완 서류가 없습니다.</Text>
                            </div>
                        ) : (
                            <List
                                dataSource={requestedSupplementalDocs}
                                renderItem={(item) => (
                                    <List.Item
                                        key={item.id}
                                        actions={[
                                            item.fileUrl && (
                                                <Button
                                                    type="text"
                                                    size="small"
                                                    icon={<DownloadOutlined />}
                                                    onClick={() => window.open(item.fileUrl!, '_blank')}
                                                >
                                                    다운로드
                                                </Button>
                                            ),
                                            item.status === 'pending' && (
                                                <Button
                                                    type="text"
                                                    size="small"
                                                    danger
                                                    icon={<DeleteOutlined />}
                                                    onClick={() => handleDeleteRequest(item.id)}
                                                >
                                                    삭제
                                                </Button>
                                            ),
                                        ].filter(Boolean)}
                                    >
                                        <List.Item.Meta
                                            title={
                                                <Space>
                                                    <Text strong>{item.docType}</Text>
                                                    <Tag color={item.supplementalType === '출입국 보완' ? 'purple' : 'cyan'}>
                                                        {item.supplementalType}
                                                    </Tag>
                                                    <Tag color={
                                                        item.status === 'pending' ? 'orange' :
                                                            item.status === 'submitted' ? 'blue' :
                                                                item.status === 'approved' ? 'green' : 'red'
                                                    }>
                                                        {item.status === 'pending' ? '제출 대기' :
                                                            item.status === 'submitted' ? '제출 완료' :
                                                                item.status === 'approved' ? '승인' : '반려'}
                                                    </Tag>
                                                </Space>
                                            }
                                            description={
                                                <Space direction="vertical" size={4}>
                                                    <Text type="secondary">사유: {item.reason}</Text>
                                                    <Text type="secondary">요청일: {item.requestDate}</Text>
                                                    {item.submittedDate && <Text type="secondary">제출일: {item.submittedDate}</Text>}
                                                </Space>
                                            }
                                        />
                                    </List.Item>
                                )}
                            />
                        )}
                    </Card>

                    {/* Type Selection Modal */}
                    <Modal
                        title="보완 서류 요청 유형 선택"
                        open={isTypeSelectionModalOpen}
                        onCancel={() => setIsTypeSelectionModalOpen(false)}
                        footer={null}
                        width={600}
                        centered
                    >
                        <Space direction="vertical" size="large" style={{ width: '100%', padding: '24px 0' }}>
                            <Text type="secondary">요청할 보완 서류의 유형을 선택해주세요.</Text>
                            <Row gutter={16}>
                                <Col span={12}>
                                    <Card
                                        hoverable
                                        style={{ textAlign: 'center', cursor: 'pointer' }}
                                        onClick={() => {
                                            setSelectedSupplementalType('출입국 보완');
                                            setIsTypeSelectionModalOpen(false);
                                            setIsRequestModalOpen(true);
                                        }}
                                    >
                                        <Space direction="vertical" size="middle">
                                            <FileTextOutlined style={{ fontSize: 48, color: '#722ed1' }} />
                                            <Title level={4} style={{ margin: 0 }}>출입국 보완</Title>
                                            <Text type="secondary">출입국 관련 서류 보완</Text>
                                        </Space>
                                    </Card>
                                </Col>
                                <Col span={12}>
                                    <Card
                                        hoverable
                                        style={{ textAlign: 'center', cursor: 'pointer' }}
                                        onClick={() => {
                                            setSelectedSupplementalType('하다시 보완');
                                            setIsTypeSelectionModalOpen(false);
                                            setIsRequestModalOpen(true);
                                        }}
                                    >
                                        <Space direction="vertical" size="middle">
                                            <FileTextOutlined style={{ fontSize: 48, color: '#13c2c2' }} />
                                            <Title level={4} style={{ margin: 0 }}>하다시 보완</Title>
                                            <Text type="secondary">하다시 관련 서류 보완</Text>
                                        </Space>
                                    </Card>
                                </Col>
                            </Row>
                        </Space>
                    </Modal>

                    {/* Document Selection Modal */}
                    <Modal
                        open={isRequestModalOpen}
                        onCancel={() => {
                            setIsRequestModalOpen(false);
                            setSelectedDocTypes([]);
                            setRequestReasons({});
                            setCurrentDocType(null);
                            setSelectedSupplementalType(null);
                        }}
                        footer={null}
                        width={1200}
                        centered
                        bodyStyle={{ padding: 0, height: '80vh', overflow: 'hidden' }}
                        closeIcon={<CloseOutlined style={{ color: 'white' }} />}
                    >
                        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                            {/* Header */}
                            <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <FileTextOutlined style={{ fontSize: 20 }} />
                                    <Text strong style={{ fontSize: 18 }}>{selectedSupplementalType} 요청</Text>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                    <Space direction="vertical" size={0} style={{ fontSize: 12, color: '#8c8c8c' }}>
                                        <Text type="secondary">• 보완 요청하는 문서 목록: {selectedDocTypes.filter(t => requestReasons[t]).join(', ')}</Text>
                                    </Space>
                                    <Button
                                        type="primary"
                                        onClick={handleSubmitRequest}
                                        disabled={selectedDocTypes.filter(t => requestReasons[t]).length === 0}
                                    >
                                        등록
                                    </Button>
                                </div>
                            </div>

                            {/* Body */}
                            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                                {/* Left Sidebar */}
                                <div style={{ width: 320, borderRight: '1px solid #f0f0f0', display: 'flex', flexDirection: 'column' }}>
                                    <div style={{ padding: 16, borderBottom: '1px solid #f0f0f0' }}>
                                        <Input
                                            placeholder="서류 유형을 검색해주세요..."
                                            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                    <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
                                        <Space direction="vertical" style={{ width: '100%' }}>
                                            {supplementalDocTypes
                                                .filter(dt => dt.name.includes(searchTerm) || dt.nameEn.toLowerCase().includes(searchTerm.toLowerCase()))
                                                .map(docType => {
                                                    const isRequested = requestedSupplementalDocs.some(r => r.docType === docType.name && r.status === 'pending');
                                                    return (
                                                        <Button
                                                            key={docType.id}
                                                            block
                                                            style={{
                                                                textAlign: 'left',
                                                                height: 'auto',
                                                                padding: '12px',
                                                                backgroundColor: currentDocType === docType.name ? '#e6f7ff' : isRequested ? '#f5f5f5' : 'white',
                                                                borderColor: currentDocType === docType.name ? '#1890ff' : '#d9d9d9',
                                                                color: isRequested ? '#8c8c8c' : 'inherit'
                                                            }}
                                                            onClick={() => !isRequested && handleDocTypeSelect(docType.name)}
                                                            disabled={isRequested}
                                                        >
                                                            <Space direction="vertical" size={2}>
                                                                <Text strong style={{ color: isRequested ? '#8c8c8c' : 'inherit' }}>
                                                                    {docType.name} {isRequested && '(보완 요청 완료)'}
                                                                </Text>
                                                                <Text type="secondary" style={{ fontSize: 12 }}>{docType.nameEn}</Text>
                                                            </Space>
                                                        </Button>
                                                    );
                                                })}
                                        </Space>
                                    </div>
                                </div>

                                {/* Right Content */}
                                <div style={{ flex: 1, padding: 24, overflowY: 'auto', backgroundColor: '#fafafa' }}>
                                    {currentDocType ? (
                                        <Space direction="vertical" size="large" style={{ width: '100%' }}>
                                            <Title level={4}>{currentDocType}</Title>

                                            {/* Thumbnail Section */}
                                            {(() => {
                                                const relatedDoc = supplementalDocTypes.find(t => t.name === currentDocType);
                                                const existingDoc = documents.find(d => d.name === relatedDoc?.relatedDocName);

                                                return (
                                                    <Card size="small" title="기존 제출 서류 확인">
                                                        {existingDoc ? (
                                                            existingDoc.imageUrl ? (
                                                                <div style={{ textAlign: 'center', backgroundColor: '#f0f0f0', padding: 16, borderRadius: 4 }}>
                                                                    <Image
                                                                        src={existingDoc.imageUrl}
                                                                        alt={existingDoc.name}
                                                                        height={300}
                                                                        style={{ objectFit: 'contain' }}
                                                                    />
                                                                </div>
                                                            ) : (
                                                                <div style={{ padding: '40px 0', textAlign: 'center' }}>
                                                                    <Text type="secondary">제출된 서류가 있지만 미리보기를 지원하지 않습니다.</Text>
                                                                    <br />
                                                                    <Text type="secondary">({existingDoc.name})</Text>
                                                                </div>
                                                            )
                                                        ) : (
                                                            <div style={{ padding: '40px 0', textAlign: 'center' }}>
                                                                <Text type="secondary">해당 유형으로 제출된 기존 서류가 없습니다.</Text>
                                                            </div>
                                                        )}
                                                    </Card>
                                                );
                                            })()}

                                            {/* Reason Input Section */}
                                            <Card size="small" title="보완 요청 사유">
                                                <TextArea
                                                    rows={6}
                                                    placeholder="보완 요청 사유를 입력해주세요."
                                                    value={requestReasons[currentDocType] || ''}
                                                    onChange={(e) => handleReasonChange(currentDocType, e.target.value)}
                                                    maxLength={500}
                                                    showCount
                                                />
                                            </Card>
                                        </Space>
                                    ) : (
                                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Text type="secondary">서류 유형을 선택해주세요</Text>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </Modal>
                </Space>
            ),
        },
    ];

    return (
        <div style={{ padding: '24px' }}>
            <Card>
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Space direction="vertical" size={8}>
                            <Title level={4} style={{ margin: 0 }}>
                                {applicationData.name} 상세 정보
                            </Title>
                            <Text type="secondary">Application ID : {applicationData.id}</Text>
                        </Space>
                        <Space size="small">
                            <Button size="small">신청무효</Button>
                            <Button type="primary" size="small">
                                통합신청서 생성
                            </Button>
                        </Space>
                    </div>

                    <Tabs type="card" activeKey={activeTab} onChange={setActiveTab} items={mainTabItems} />
                </Space>
            </Card>
        </div>
    );
};

export default ServiceApplicationDetailPage;
