import React, { useState } from 'react';
import { Typography, Card, Input, Button, List, Space, Breadcrumb } from 'antd';
import { HomeOutlined, SearchOutlined, CloseOutlined, FileTextOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;
const { TextArea } = Input;

interface DocumentType {
    id: string;
    label: string;
    labelEn: string;
}

interface SelectedDocument {
    id: string;
    type: DocumentType;
    reason: string;
}

const SupplementalDocumentRequestPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [selectedDocuments, setSelectedDocuments] = useState<SelectedDocument[]>([]);

    const documentTypes: DocumentType[] = [
        { id: 'others', label: '기타', labelEn: 'Others' },
        { id: 'passport', label: '여권', labelEn: 'Passport' },
        { id: 'arc', label: '외국인등록증', labelEn: 'ARC' },
        { id: 'residence', label: '거주지 서류', labelEn: 'Residence Docs' },
        { id: 'enrollment', label: '재학증명서', labelEn: 'Enrollment Cert' },
        { id: 'admission', label: '표준입학허가서', labelEn: 'Admission Letter' },
        { id: 'finance', label: '재정유지확인서', labelEn: 'Finance Proof' },
        { id: 'scholarship', label: '장학증명서', labelEn: 'Scholarship' },
        { id: 'deposit', label: '예치확인서', labelEn: 'Deposit' },
        { id: 'tuition', label: '등록금 납입 증명서', labelEn: 'Tuition Receipt' },
        { id: 'transcript', label: '성적증명서', labelEn: 'Transcript' },
        { id: 'attendance', label: '출석증명서', labelEn: 'Attendance' },
    ];

    const filteredDocumentTypes = documentTypes.filter(doc =>
        doc.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.labelEn.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleDocumentSelect = (docType: DocumentType) => {
        // Check if already selected
        const isAlreadySelected = selectedDocuments.some(doc => doc.type.id === docType.id);
        if (isAlreadySelected) {
            return;
        }

        const newDocument: SelectedDocument = {
            id: `${docType.id}-${Date.now()}`,
            type: docType,
            reason: '',
        };

        setSelectedDocuments([...selectedDocuments, newDocument]);
    };

    const handleRemoveDocument = (documentId: string) => {
        setSelectedDocuments(selectedDocuments.filter(doc => doc.id !== documentId));
    };

    const handleReasonChange = (documentId: string, reason: string) => {
        setSelectedDocuments(
            selectedDocuments.map(doc =>
                doc.id === documentId ? { ...doc, reason } : doc
            )
        );
    };

    const handleRegister = () => {
        console.log('Registering documents:', selectedDocuments);
        // TODO: Implement registration logic
    };

    return (
        <div style={{ padding: '24px', minHeight: '100vh', background: '#f5f5f5' }}>
            <Breadcrumb style={{ marginBottom: 16 }}>
                <Breadcrumb.Item>
                    <HomeOutlined />
                </Breadcrumb.Item>
                <Breadcrumb.Item>체류 관리</Breadcrumb.Item>
                <Breadcrumb.Item>보완 서류 요청</Breadcrumb.Item>
            </Breadcrumb>

            <Title level={2} style={{ marginBottom: 24 }}>
                보완 서류 요청
            </Title>

            <div style={{ display: 'flex', gap: 24, height: 'calc(100vh - 200px)' }}>
                {/* Left Panel - Document Selection */}
                <Card
                    style={{
                        flex: '0 0 320px',
                        height: '100%',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                    bodyStyle={{
                        padding: 0,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    <div style={{ padding: 16, borderBottom: '1px solid #f0f0f0' }}>
                        <Input
                            placeholder="Search document types..."
                            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            size="large"
                        />
                    </div>

                    <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
                        <Space direction="vertical" style={{ width: '100%' }} size="small">
                            {filteredDocumentTypes.map((docType) => {
                                const isSelected = selectedDocuments.some(doc => doc.type.id === docType.id);
                                return (
                                    <Button
                                        key={docType.id}
                                        type={isSelected ? 'primary' : 'default'}
                                        block
                                        size="large"
                                        onClick={() => handleDocumentSelect(docType)}
                                        disabled={isSelected}
                                        style={{
                                            textAlign: 'left',
                                            height: 'auto',
                                            padding: '12px 16px',
                                            whiteSpace: 'normal',
                                            wordBreak: 'keep-all',
                                        }}
                                    >
                                        <div>
                                            <div style={{ fontWeight: 500 }}>{docType.label}</div>
                                            <div style={{ fontSize: 12, opacity: 0.7 }}>{docType.labelEn}</div>
                                        </div>
                                    </Button>
                                );
                            })}
                        </Space>
                    </div>
                </Card>

                {/* Right Panel - Request Composition */}
                <Card
                    style={{
                        flex: 1,
                        height: '100%',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                    bodyStyle={{
                        padding: 0,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    {/* Header */}
                    <div
                        style={{
                            padding: '16px 24px',
                            borderBottom: '1px solid #f0f0f0',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            background: '#fafafa',
                        }}
                    >
                        <Text strong style={{ fontSize: 16 }}>
                            Requesting {selectedDocuments.length} document{selectedDocuments.length !== 1 ? 's' : ''}
                        </Text>
                        <Button
                            type="primary"
                            size="large"
                            onClick={handleRegister}
                            disabled={selectedDocuments.length === 0 || selectedDocuments.some(doc => !doc.reason.trim())}
                        >
                            등록 (Register)
                        </Button>
                    </div>

                    {/* Dynamic Form Area */}
                    <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
                        {selectedDocuments.length === 0 ? (
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    height: '100%',
                                    color: '#bfbfbf',
                                }}
                            >
                                <FileTextOutlined style={{ fontSize: 64, marginBottom: 16 }} />
                                <Text type="secondary" style={{ fontSize: 16 }}>
                                    왼쪽에서 문서 유형을 선택하여 요청을 시작하세요
                                </Text>
                                <Text type="secondary" style={{ fontSize: 14 }}>
                                    Select document types from the left panel to start
                                </Text>
                            </div>
                        ) : (
                            <Space direction="vertical" style={{ width: '100%' }} size="large">
                                {selectedDocuments.map((doc) => (
                                    <Card
                                        key={doc.id}
                                        style={{
                                            border: '1px solid #d9d9d9',
                                            borderRadius: 8,
                                        }}
                                        bodyStyle={{ padding: 20 }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                                            <div>
                                                <Title level={4} style={{ margin: 0, marginBottom: 4 }}>
                                                    {doc.type.label}
                                                </Title>
                                                <Text type="secondary">{doc.type.labelEn}</Text>
                                            </div>
                                            <Button
                                                type="text"
                                                danger
                                                icon={<CloseOutlined />}
                                                onClick={() => handleRemoveDocument(doc.id)}
                                                style={{ marginTop: -8, marginRight: -8 }}
                                            >
                                                Remove
                                            </Button>
                                        </div>

                                        <div style={{ marginBottom: 16 }}>
                                            <Text strong style={{ display: 'block', marginBottom: 8 }}>
                                                보완 사유를 입력해주세요 *
                                            </Text>
                                            <Text type="secondary" style={{ display: 'block', marginBottom: 8, fontSize: 12 }}>
                                                Please enter the reason for the request
                                            </Text>
                                            <TextArea
                                                rows={4}
                                                placeholder="예: 여권 만료일이 명확하게 보이지 않습니다. 선명한 사진을 다시 제출해주세요."
                                                value={doc.reason}
                                                onChange={(e) => handleReasonChange(doc.id, e.target.value)}
                                                style={{ resize: 'vertical' }}
                                            />
                                        </div>

                                        <div>
                                            <Text strong style={{ display: 'block', marginBottom: 8 }}>
                                                이전 제출 문서 미리보기
                                            </Text>
                                            <Text type="secondary" style={{ display: 'block', marginBottom: 8, fontSize: 12 }}>
                                                Previous Document Preview
                                            </Text>
                                            <div
                                                style={{
                                                    width: '100%',
                                                    height: 200,
                                                    background: '#f5f5f5',
                                                    border: '1px dashed #d9d9d9',
                                                    borderRadius: 8,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    color: '#bfbfbf',
                                                }}
                                            >
                                                <div style={{ textAlign: 'center' }}>
                                                    <FileTextOutlined style={{ fontSize: 48, marginBottom: 8 }} />
                                                    <div>
                                                        <Text type="secondary">Document Preview</Text>
                                                    </div>
                                                    <div>
                                                        <Text type="secondary" style={{ fontSize: 12 }}>
                                                            (Placeholder for previous document)
                                                        </Text>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </Space>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default SupplementalDocumentRequestPage;
