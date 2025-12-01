import React, { useState } from 'react';
import { Typography, Card, Button, Tabs, Descriptions, Tag, Space, message, Badge } from 'antd';
import { ArrowLeftOutlined, EditOutlined, CopyOutlined, FileTextOutlined, CheckCircleOutlined, CloseCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

interface DocumentItem {
    key: string;
    type: string;
    status: string;
    uploadDate: string;
    fileUrl?: string;
}

const SupplementalDocumentDetailPage: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [activeTab, setActiveTab] = useState<string>('application-info');
    const [documentTab, setDocumentTab] = useState<string>('all');

    // Mock user data
    const userData = {
        name: '김철수',
        id: id || '1093',
        email: 'kim@example.com',
        phone: '010-1234-5678',
        nationality: '대한민국',
        passportNumber: 'M12345678',
        passportExpiry: '2030-12-31',
        arcNumber: '123456-7890123',
        arcIssueDate: '2024-01-15',
        address: '서울특별시 강남구 테헤란로 123',
        addressDetail: '456호',
        postalCode: '06234',
        university: '서울대학교',
        department: '컴퓨터공학과',
        studentId: '2024-12345',
        admissionDate: '2024-03-01',
        immigrationSerial: 'KR2024001234',
        applicationType: '신규 체류허가',
        applicationDate: '2024-11-01',
        status: '보완 요청',
    };

    const mockDocuments: DocumentItem[] = [
        {
            key: '1',
            type: '여권',
            status: '승인',
            uploadDate: '2024-11-10',
        },
        {
            key: '2',
            type: '재학증명서',
            status: '보완 요청',
            uploadDate: '2024-11-11',
        },
        {
            key: '3',
            type: '외국인등록증',
            status: '검토 대기',
            uploadDate: '2024-11-12',
        },
        {
            key: '4',
            type: '거주지 서류',
            status: '승인',
            uploadDate: '2024-11-13',
        },
    ];

    const handleCopy = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        message.success(`${label} 복사되었습니다`);
    };

    const handleEdit = (section: string) => {
        message.info(`${section} 수정 기능은 준비 중입니다`);
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case '승인':
                return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
            case '검토 대기':
                return <ClockCircleOutlined style={{ color: '#1890ff' }} />;
            case '보완 요청':
                return <FileTextOutlined style={{ color: '#faad14' }} />;
            case '반려':
                return <CloseCircleOutlined style={{ color: '#ff4d4f' }} />;
            default:
                return null;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case '승인':
                return 'success';
            case '검토 대기':
                return 'processing';
            case '보완 요청':
                return 'warning';
            case '반려':
                return 'error';
            default:
                return 'default';
        }
    };

    const filteredDocuments = mockDocuments.filter((doc) => {
        if (documentTab === 'all') return true;
        if (documentTab === 'pending') return doc.status === '검토 대기';
        if (documentTab === 'approved') return doc.status === '승인';
        if (documentTab === 'rejected') return doc.status === '반려';
        if (documentTab === 'supplemental') return doc.status === '보완 요청';
        return true;
    });

    const renderInfoSection = (title: string, items: { label: string; value: string; copyable?: boolean }[]) => (
        <Card
            title={title}
            extra={
                <Button
                    type="link"
                    icon={<EditOutlined />}
                    onClick={() => handleEdit(title)}
                >
                    수정
                </Button>
            }
            style={{ marginBottom: 16 }}
        >
            <Descriptions column={2} bordered>
                {items.map((item, index) => (
                    <Descriptions.Item key={index} label={item.label}>
                        <Space>
                            <Text>{item.value}</Text>
                            {item.copyable && (
                                <Button
                                    type="text"
                                    size="small"
                                    icon={<CopyOutlined />}
                                    onClick={() => handleCopy(item.value, item.label)}
                                />
                            )}
                        </Space>
                    </Descriptions.Item>
                ))}
            </Descriptions>
        </Card>
    );

    return (
        <div style={{ padding: '24px' }}>
            {/* Header */}
            <div style={{ marginBottom: 24 }}>
                <Button
                    type="text"
                    icon={<ArrowLeftOutlined />}
                    onClick={() => navigate('/residence-admin/supplemental-request')}
                    style={{ marginBottom: 16 }}
                >
                    목록으로
                </Button>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <Title level={2} style={{ margin: 0 }}>
                            {userData.name} ({userData.id})
                        </Title>
                        <Tag color={getStatusColor(userData.status)} style={{ marginTop: 8 }}>
                            {userData.status}
                        </Tag>
                    </div>
                    <Space>
                        <Button type="primary">보완 요청</Button>
                        <Button>승인</Button>
                        <Button danger>반려</Button>
                    </Space>
                </div>
            </div>

            {/* Main Tabs */}
            <Card>
                <Tabs activeKey={activeTab} onChange={setActiveTab}>
                    <TabPane tab="신청 정보" key="application-info">
                        <div style={{ padding: '16px 0' }}>
                            {/* Basic Information */}
                            {renderInfoSection('기본 정보', [
                                { label: '이름', value: userData.name, copyable: true },
                                { label: '이메일', value: userData.email, copyable: true },
                                { label: '전화번호', value: userData.phone, copyable: true },
                                { label: '국적', value: userData.nationality },
                            ])}

                            {/* Passport Information */}
                            {renderInfoSection('여권 정보', [
                                { label: '여권번호', value: userData.passportNumber, copyable: true },
                                { label: '만료일', value: userData.passportExpiry },
                            ])}

                            {/* ARC Information */}
                            {renderInfoSection('외국인등록증 정보', [
                                { label: '외국인등록번호', value: userData.arcNumber, copyable: true },
                                { label: '발급일', value: userData.arcIssueDate },
                            ])}

                            {/* Address Information */}
                            {renderInfoSection('주소 정보', [
                                { label: '주소', value: userData.address, copyable: true },
                                { label: '상세주소', value: userData.addressDetail },
                                { label: '우편번호', value: userData.postalCode, copyable: true },
                            ])}

                            {/* University Information */}
                            {renderInfoSection('대학 정보', [
                                { label: '대학교', value: userData.university },
                                { label: '학과', value: userData.department },
                                { label: '학번', value: userData.studentId, copyable: true },
                                { label: '입학일', value: userData.admissionDate },
                            ])}

                            {/* Immigration Serial */}
                            {renderInfoSection('출입국 일련번호', [
                                { label: '일련번호', value: userData.immigrationSerial, copyable: true },
                            ])}

                            {/* Immigration Application Info */}
                            {renderInfoSection('출입국 신청 정보', [
                                { label: '신청 유형', value: userData.applicationType },
                                { label: '신청일', value: userData.applicationDate },
                            ])}

                            {/* Document Review Status */}
                            <Card
                                title="제출 서류 검토 상태"
                                style={{ marginTop: 16 }}
                            >
                                <Tabs activeKey={documentTab} onChange={setDocumentTab} type="card">
                                    <TabPane
                                        tab={
                                            <span>
                                                전체 <Badge count={mockDocuments.length} style={{ backgroundColor: '#1890ff' }} />
                                            </span>
                                        }
                                        key="all"
                                    />
                                    <TabPane
                                        tab={
                                            <span>
                                                검토 대기 <Badge count={mockDocuments.filter(d => d.status === '검토 대기').length} />
                                            </span>
                                        }
                                        key="pending"
                                    />
                                    <TabPane
                                        tab={
                                            <span>
                                                승인 <Badge count={mockDocuments.filter(d => d.status === '승인').length} style={{ backgroundColor: '#52c41a' }} />
                                            </span>
                                        }
                                        key="approved"
                                    />
                                    <TabPane
                                        tab={
                                            <span>
                                                반려 <Badge count={mockDocuments.filter(d => d.status === '반려').length} style={{ backgroundColor: '#ff4d4f' }} />
                                            </span>
                                        }
                                        key="rejected"
                                    />
                                    <TabPane
                                        tab={
                                            <span>
                                                보완 요청 <Badge count={mockDocuments.filter(d => d.status === '보완 요청').length} style={{ backgroundColor: '#faad14' }} />
                                            </span>
                                        }
                                        key="supplemental"
                                    />
                                </Tabs>

                                <div style={{ marginTop: 16 }}>
                                    {filteredDocuments.map((doc) => (
                                        <Card
                                            key={doc.key}
                                            size="small"
                                            style={{ marginBottom: 8 }}
                                            bodyStyle={{ padding: '12px 16px' }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <Space>
                                                    {getStatusIcon(doc.status)}
                                                    <Text strong>{doc.type}</Text>
                                                    <Tag color={getStatusColor(doc.status)}>{doc.status}</Tag>
                                                    <Text type="secondary" style={{ fontSize: 12 }}>
                                                        업로드: {doc.uploadDate}
                                                    </Text>
                                                </Space>
                                                <Space>
                                                    <Button size="small">미리보기</Button>
                                                    <Button size="small">다운로드</Button>
                                                    {doc.status === '검토 대기' && (
                                                        <>
                                                            <Button size="small" type="primary">승인</Button>
                                                            <Button size="small" danger>반려</Button>
                                                        </>
                                                    )}
                                                </Space>
                                            </div>
                                        </Card>
                                    ))}

                                    {filteredDocuments.length === 0 && (
                                        <div style={{ textAlign: 'center', padding: '40px 0', color: '#bfbfbf' }}>
                                            <FileTextOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                                            <div>
                                                <Text type="secondary">해당 상태의 문서가 없습니다</Text>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </Card>
                        </div>
                    </TabPane>

                    <TabPane tab="서류 검토 이력" key="review-history">
                        <div style={{ padding: '40px 0', textAlign: 'center', color: '#bfbfbf' }}>
                            <FileTextOutlined style={{ fontSize: 64, marginBottom: 16 }} />
                            <div>
                                <Text type="secondary">서류 검토 이력이 없습니다</Text>
                            </div>
                        </div>
                    </TabPane>
                </Tabs>
            </Card>
        </div>
    );
};

export default SupplementalDocumentDetailPage;
