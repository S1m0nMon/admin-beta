import React, { useState } from 'react';
import { Typography, Card, Select, Button, Upload, Table, Space, Tag, Steps, Flex, Breadcrumb, message, Tabs, Input } from 'antd';
import { UploadOutlined, CheckCircleOutlined, CloseCircleOutlined, UserOutlined, FileTextOutlined, SendOutlined, HomeOutlined } from '@ant-design/icons';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import type { UploadFile, UploadProps } from 'antd/es/upload/interface';

const { Title, Text } = Typography;
const { Option } = Select;
const { Dragger } = Upload;

interface MatchedStudent {
    key: string;
    name: string;
    studentId: string;
    birthDate: string;
    fileName: string;
    matched: boolean;
    matchedBy?: string;
}

const BulkDocumentUploadWorkflowPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams<{ id: string }>();
    const university = location.state?.university;

    const [currentStep, setCurrentStep] = useState<number>(0);
    const [selectedDocType, setSelectedDocType] = useState<string>('');
    const [fileList, setFileList] = useState<UploadFile[]>([]);
    const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);
    const [matchedStudents, setMatchedStudents] = useState<MatchedStudent[]>([]);
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    const [unmatchedDocs, setUnmatchedDocs] = useState<any[]>([]);
    const [selectedDoc, setSelectedDoc] = useState<any>(null);
    const [searchField, setSearchField] = useState<string>('name');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [searchResults, setSearchResults] = useState<any[]>([]);

    const documentTypes = [
        { value: '재학증명서', label: '재학증명서' },
        { value: '기숙사 거주 증명서', label: '기숙사 거주 증명서' },
        { value: '등록금 납입 증명서', label: '등록금 납입 증명서' },
    ];

    const uploadProps: UploadProps = {
        name: 'file',
        multiple: true,
        accept: 'application/pdf,.pdf,image/*,.png,.jpg,.jpeg,.gif',
        fileList: fileList,
        beforeUpload: (file) => {
            setFileList([...fileList, file]);
            return false;
        },
        onRemove: (file) => {
            const index = fileList.indexOf(file);
            const newFileList = fileList.slice();
            newFileList.splice(index, 1);
            setFileList(newFileList);
        },
    };

    const handleDocTypeSelect = (value: string) => {
        setSelectedDocType(value);
    };

    const handleProcessFiles = () => {
        if (!selectedDocType) {
            message.error('문서 유형을 선택해주세요.');
            return;
        }
        if (fileList.length === 0) {
            message.error('파일을 업로드해주세요.');
            return;
        }

        setIsProcessing(true);
        setCurrentStep(1);

        setTimeout(() => {
            const processed: any[] = [];

            fileList.forEach((file, idx) => {
                const pageCount = Math.floor(Math.random() * 8) + 1;

                if (pageCount >= 3) {
                    for (let i = 1; i <= pageCount; i++) {
                        processed.push({
                            key: `${idx}-${i}`,
                            fileName: `${file.name.replace('.pdf', '')}_page${i}.pdf`,
                            originalFileName: file.name,
                            pageNumber: i,
                            totalPages: pageCount,
                            size: Math.floor(file.size! / pageCount),
                            isSplit: true,
                        });
                    }
                } else {
                    processed.push({
                        key: `${idx}`,
                        fileName: file.name,
                        originalFileName: file.name,
                        pageNumber: null,
                        totalPages: pageCount,
                        size: file.size,
                        isSplit: false,
                    });
                }
            });

            setUploadedFiles(processed);
            setIsProcessing(false);
            setCurrentStep(2);

            const splitCount = processed.filter(f => f.isSplit).length;
            if (splitCount > 0) {
                message.success(`${splitCount}개의 페이지로 분할되었습니다.`);
            }
        }, 2000);
    };

    const handleStartMatching = () => {
        setIsProcessing(true);
        setCurrentStep(3);

        setTimeout(() => {
            const mockStudents: MatchedStudent[] = [
                {
                    key: '1',
                    name: '김철수',
                    studentId: '2024001',
                    birthDate: '2000-01-01',
                    fileName: uploadedFiles[0]?.fileName || 'document1.pdf',
                    matched: true,
                    matchedBy: 'name',
                },
                {
                    key: '2',
                    name: '이영희',
                    studentId: '2024002',
                    birthDate: '2000-02-02',
                    fileName: uploadedFiles[1]?.fileName || 'document2.pdf',
                    matched: true,
                    matchedBy: 'studentId',
                },
                {
                    key: '3',
                    name: '박민수',
                    studentId: '2024003',
                    birthDate: '2000-03-03',
                    fileName: '',
                    matched: false,
                },
            ];

            const matchedFileNames = mockStudents.filter(s => s.matched).map(s => s.fileName);
            const unmatched = uploadedFiles.filter(f => !matchedFileNames.includes(f.fileName));
            setUnmatchedDocs(unmatched);
            if (unmatched.length > 0) {
                setSelectedDoc(unmatched[0]);
            }

            setMatchedStudents(mockStudents);
            setIsProcessing(false);
            setCurrentStep(4);
        }, 2000);
    };

    const handleSendToServer = () => {
        setIsProcessing(true);
        setCurrentStep(5);

        setTimeout(() => {
            setIsProcessing(false);
            setCurrentStep(6);
        }, 2000);
    };

    const handleComplete = () => {
        navigate('/residence-admin/new/bulk-doc-upload');
    };

    const handleSearch = () => {
        if (!searchQuery.trim()) {
            message.warning('검색어를 입력해주세요.');
            return;
        }

        // Mock search results
        const mockResults = [
            {
                key: '1',
                name: '김철수',
                studentId: '2024001',
                birthDate: '2000-01-01',
                department: '컴퓨터공학과',
            },
            {
                key: '2',
                name: '이영희',
                studentId: '2024002',
                birthDate: '2000-02-02',
                department: '경영학과',
            },
            {
                key: '3',
                name: '박민수',
                studentId: '2024003',
                birthDate: '2000-03-03',
                department: '전자공학과',
            },
        ];

        // Filter based on search field and query
        const filtered = mockResults.filter(user => {
            const value = user[searchField as keyof typeof user]?.toString().toLowerCase() || '';
            return value.includes(searchQuery.toLowerCase());
        });

        setSearchResults(filtered);

        if (filtered.length === 0) {
            message.info('검색 결과가 없습니다.');
        } else {
            message.success(`${filtered.length}명의 사용자를 찾았습니다.`);
        }
    };

    const handleAssignDocument = (user: any) => {
        if (!selectedDoc) {
            message.error('서류를 선택해주세요.');
            return;
        }

        // Update matched students
        const updatedStudents = [...matchedStudents];
        const existingIndex = updatedStudents.findIndex(s => s.studentId === user.studentId);

        if (existingIndex >= 0) {
            // Update existing student
            updatedStudents[existingIndex] = {
                ...updatedStudents[existingIndex],
                fileName: selectedDoc.fileName,
                matched: true,
                matchedBy: 'manual',
            };
        } else {
            // Add new student
            updatedStudents.push({
                key: user.key,
                name: user.name,
                studentId: user.studentId,
                birthDate: user.birthDate,
                fileName: selectedDoc.fileName,
                matched: true,
                matchedBy: 'manual',
            });
        }

        setMatchedStudents(updatedStudents);

        // Remove from unmatched docs
        const updatedUnmatched = unmatchedDocs.filter(doc => doc.key !== selectedDoc.key);
        setUnmatchedDocs(updatedUnmatched);

        // Select next unmatched doc if available
        if (updatedUnmatched.length > 0) {
            setSelectedDoc(updatedUnmatched[0]);
        } else {
            setSelectedDoc(null);
        }

        // Clear search
        setSearchResults([]);
        setSearchQuery('');

        message.success(`${user.name}에게 ${selectedDoc.fileName}을(를) 할당했습니다.`);
    };

    const steps = [
        { title: '문서 유형 선택', icon: <FileTextOutlined /> },
        { title: '파일 업로드', icon: <UploadOutlined /> },
        { title: '파일 처리', icon: null },
        { title: '유저 매칭', icon: <UserOutlined /> },
        { title: '매칭 결과 확인', icon: null },
        { title: '서버 전송', icon: <SendOutlined /> },
        { title: '완료', icon: <CheckCircleOutlined /> },
    ];

    const fileColumns = [
        {
            title: '파일명',
            dataIndex: 'fileName',
            key: 'fileName',
            render: (text: string, record: any) => (
                <div>
                    <div>{text}</div>
                    {record.isSplit && (
                        <Text type="secondary" style={{ fontSize: 12 }}>
                            원본: {record.originalFileName}
                        </Text>
                    )}
                </div>
            ),
        },
        {
            title: '페이지 정보',
            key: 'pageInfo',
            render: (_: any, record: any) => {
                if (record.isSplit) {
                    return (
                        <Tag color="blue">
                            {record.pageNumber} / {record.totalPages}
                        </Tag>
                    );
                }
                return <Text>{record.totalPages}페이지</Text>;
            },
        },
        {
            title: '상태',
            key: 'status',
            render: (_: any, record: any) => {
                if (record.isSplit) {
                    return <Tag color="green">분할됨</Tag>;
                }
                return <Tag>원본</Tag>;
            },
        },
        {
            title: '크기',
            dataIndex: 'size',
            key: 'size',
            render: (size: number) => `${(size / 1024).toFixed(2)} KB`,
        },
    ];

    const matchedStudentColumns = [
        {
            title: '이름',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: '학번',
            dataIndex: 'studentId',
            key: 'studentId',
        },
        {
            title: '생년월일',
            dataIndex: 'birthDate',
            key: 'birthDate',
        },
        {
            title: '매칭된 파일',
            dataIndex: 'fileName',
            key: 'fileName',
            render: (text: string) => text || '-',
        },
        {
            title: '매칭 상태',
            key: 'matched',
            render: (_: any, record: MatchedStudent) => (
                <Space>
                    {record.matched ? (
                        <>
                            <Tag icon={<CheckCircleOutlined />} color="success">매칭됨</Tag>
                            {record.matchedBy && <Text type="secondary">({record.matchedBy})</Text>}
                        </>
                    ) : (
                        <Tag icon={<CloseCircleOutlined />} color="error">매칭 안됨</Tag>
                    )}
                </Space>
            ),
        },
    ];

    const renderStepContent = () => {
        switch (currentStep) {
            case 0:
                return (
                    <Flex vertical gap="large">
                        <div>
                            <Text strong style={{ fontSize: 16 }}>문서 유형을 선택하세요</Text>
                            <Select
                                value={selectedDocType}
                                onChange={handleDocTypeSelect}
                                placeholder="문서 유형을 선택하세요"
                                style={{ width: '100%', marginTop: 16 }}
                                size="large"
                            >
                                {documentTypes.map(doc => (
                                    <Option key={doc.value} value={doc.value}>
                                        {doc.label}
                                    </Option>
                                ))}
                            </Select>
                        </div>

                        {selectedDocType && (
                            <>
                                <div>
                                    <Text strong style={{ fontSize: 16 }}>파일을 업로드하세요</Text>
                                    <div style={{ marginTop: 16 }}>
                                        <Dragger {...uploadProps}>
                                            <p className="ant-upload-drag-icon">
                                                <UploadOutlined style={{ fontSize: 48, color: '#9CA3AF' }} />
                                            </p>
                                            <p className="ant-upload-text">파일을 여기에 끌어다 놓으세요</p>
                                            <p className="ant-upload-hint" style={{ color: '#6B7280' }}>
                                                3페이지 이상의 PDF 파일을 업로드하면 페이지별로 분할됩니다
                                            </p>
                                            <Button type="link" icon={<UploadOutlined />} style={{ marginTop: 16 }}>
                                                파일 선택하기
                                            </Button>
                                        </Dragger>
                                    </div>
                                </div>

                                <Button
                                    type="primary"
                                    size="large"
                                    onClick={handleProcessFiles}
                                    disabled={fileList.length === 0}
                                    block
                                >
                                    파일 처리 시작
                                </Button>
                            </>
                        )}
                    </Flex>
                );

            case 1:
                return (
                    <Flex vertical gap="middle" align="center" style={{ padding: '60px 0' }}>
                        <UploadOutlined style={{ fontSize: 64, color: '#1890ff' }} spin />
                        <Title level={4}>파일을 처리하고 있습니다...</Title>
                        <Text type="secondary">PDF 파일을 분석하고 페이지를 분할하고 있습니다.</Text>
                    </Flex>
                );

            case 2:
                return (
                    <Flex vertical gap="large">
                        <div>
                            <Text strong style={{ fontSize: 16 }}>처리된 파일 목록</Text>
                            <div style={{ marginTop: 8, marginBottom: 16, padding: 12, background: '#f0f5ff', borderRadius: 8 }}>
                                <Text>
                                    총 {uploadedFiles.length}개 파일
                                    {uploadedFiles.filter(f => f.isSplit).length > 0 && (
                                        <Text type="secondary">
                                            {' '}(분할된 페이지: {uploadedFiles.filter(f => f.isSplit).length}개)
                                        </Text>
                                    )}
                                </Text>
                            </div>
                            <Table
                                columns={fileColumns}
                                dataSource={uploadedFiles}
                                pagination={false}
                                size="small"
                            />
                        </div>

                        <Button type="primary" size="large" onClick={handleStartMatching} block>
                            학생 매칭 시작
                        </Button>
                    </Flex>
                );

            case 3:
                return (
                    <Flex vertical gap="middle" align="center" style={{ padding: '60px 0' }}>
                        <UserOutlined style={{ fontSize: 64, color: '#1890ff' }} spin />
                        <Title level={4}>학생 정보와 매칭 중입니다...</Title>
                        <Text type="secondary">파일명, 학번, 생년월일을 기준으로 자동 매칭하고 있습니다.</Text>
                    </Flex>
                );

            case 4:
                const successfulMatches = matchedStudents.filter(s => s.matched);

                return (
                    <Flex vertical gap="large">
                        <Tabs
                            defaultActiveKey="success"
                            items={[
                                {
                                    key: 'success',
                                    label: `매칭 성공 (${successfulMatches.length})`,
                                    children: (
                                        <div>
                                            <Table
                                                columns={matchedStudentColumns}
                                                dataSource={successfulMatches}
                                                pagination={false}
                                                size="small"
                                            />
                                        </div>
                                    ),
                                },
                                {
                                    key: 'failed',
                                    label: `매칭 실패 (${unmatchedDocs.length})`,
                                    children: (
                                        <div style={{ display: 'flex', gap: 16, minHeight: 500 }}>
                                            <div style={{ flex: 2, border: '1px solid #d9d9d9', borderRadius: 8, padding: 16 }}>
                                                <Text strong style={{ fontSize: 16, marginBottom: 16, display: 'block' }}>
                                                    매칭 실패 서류
                                                </Text>
                                                {unmatchedDocs.length > 0 ? (
                                                    <div>
                                                        <Select
                                                            value={selectedDoc?.fileName}
                                                            onChange={(value) => {
                                                                const doc = unmatchedDocs.find(d => d.fileName === value);
                                                                setSelectedDoc(doc);
                                                            }}
                                                            style={{ width: '100%', marginBottom: 16 }}
                                                        >
                                                            {unmatchedDocs.map(doc => (
                                                                <Option key={doc.key} value={doc.fileName}>
                                                                    {doc.fileName}
                                                                </Option>
                                                            ))}
                                                        </Select>
                                                        <div style={{
                                                            background: '#f5f5f5',
                                                            borderRadius: 8,
                                                            padding: 40,
                                                            textAlign: 'center',
                                                            minHeight: 400,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center'
                                                        }}>
                                                            <div>
                                                                <FileTextOutlined style={{ fontSize: 64, color: '#999', marginBottom: 16 }} />
                                                                <div>
                                                                    <Text strong style={{ display: 'block', fontSize: 16 }}>
                                                                        {selectedDoc?.fileName}
                                                                    </Text>
                                                                    <Text type="secondary">
                                                                        {selectedDoc?.isSplit ? `${selectedDoc.pageNumber} / ${selectedDoc.totalPages} 페이지` : `${selectedDoc?.totalPages} 페이지`}
                                                                    </Text>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <Text type="secondary">매칭 실패한 서류가 없습니다.</Text>
                                                )}
                                            </div>

                                            <div style={{ flex: 1, border: '1px solid #d9d9d9', borderRadius: 8, padding: 16 }}>
                                                <Text strong style={{ fontSize: 16, marginBottom: 16, display: 'block' }}>
                                                    유저 검색
                                                </Text>
                                                <Space direction="vertical" style={{ width: '100%' }} size="middle">
                                                    <div>
                                                        <Text style={{ display: 'block', marginBottom: 8 }}>검색 항목</Text>
                                                        <Select
                                                            value={searchField}
                                                            onChange={setSearchField}
                                                            style={{ width: '100%' }}
                                                        >
                                                            <Option value="name">이름</Option>
                                                            <Option value="studentId">학번</Option>
                                                            <Option value="birthDate">생년월일</Option>
                                                        </Select>
                                                    </div>
                                                    <div>
                                                        <Text style={{ display: 'block', marginBottom: 8 }}>검색어</Text>
                                                        <Input.Search
                                                            placeholder={
                                                                searchField === 'name' ? '이름 입력' :
                                                                    searchField === 'studentId' ? '학번 입력' :
                                                                        '생년월일 입력 (YYYY-MM-DD)'
                                                            }
                                                            value={searchQuery}
                                                            onChange={(e) => setSearchQuery(e.target.value)}
                                                            onSearch={handleSearch}
                                                            enterButton="검색"
                                                        />
                                                    </div>
                                                    <div style={{ marginTop: 16 }}>
                                                        {searchResults.length > 0 ? (
                                                            <div>
                                                                <Text strong style={{ display: 'block', marginBottom: 12 }}>
                                                                    검색 결과 ({searchResults.length})
                                                                </Text>
                                                                <Space direction="vertical" style={{ width: '100%' }} size="small">
                                                                    {searchResults.map(user => (
                                                                        <Card
                                                                            key={user.key}
                                                                            size="small"
                                                                            style={{ width: '100%' }}
                                                                            bodyStyle={{ padding: 12 }}
                                                                        >
                                                                            <div style={{ marginBottom: 8 }}>
                                                                                <Text strong>{user.name}</Text>
                                                                                <br />
                                                                                <Text type="secondary" style={{ fontSize: 12 }}>
                                                                                    {user.studentId} | {user.birthDate}
                                                                                </Text>
                                                                                <br />
                                                                                <Text type="secondary" style={{ fontSize: 12 }}>
                                                                                    {user.department}
                                                                                </Text>
                                                                            </div>
                                                                            <Button
                                                                                type="primary"
                                                                                size="small"
                                                                                block
                                                                                onClick={() => handleAssignDocument(user)}
                                                                                disabled={!selectedDoc}
                                                                            >
                                                                                할당
                                                                            </Button>
                                                                        </Card>
                                                                    ))}
                                                                </Space>
                                                            </div>
                                                        ) : (
                                                            <Text type="secondary" style={{ fontSize: 12 }}>
                                                                {searchQuery ? '검색 결과가 없습니다.' : '검색어를 입력하고 검색 버튼을 클릭하세요.'}
                                                            </Text>
                                                        )}
                                                    </div>
                                                </Space>
                                            </div>
                                        </div>
                                    ),
                                },
                            ]}
                        />

                        <Button type="primary" size="large" onClick={handleSendToServer} block>
                            서버로 전송
                        </Button>
                    </Flex>
                );

            case 5:
                return (
                    <Flex vertical gap="middle" align="center" style={{ padding: '60px 0' }}>
                        <SendOutlined style={{ fontSize: 64, color: '#1890ff' }} spin />
                        <Title level={4}>서버로 데이터를 전송 중입니다...</Title>
                        <Text type="secondary">매칭된 문서를 학생들에게 전송하고 있습니다.</Text>
                    </Flex>
                );

            case 6:
                return (
                    <Flex vertical gap="middle" align="center" style={{ padding: '60px 0' }}>
                        <CheckCircleOutlined style={{ fontSize: 64, color: '#52c41a' }} />
                        <Title level={3}>전송 완료!</Title>
                        <Text type="secondary" style={{ fontSize: 16 }}>
                            {matchedStudents.filter(s => s.matched).length}명의 학생에게 {selectedDocType} 문서가 성공적으로 전송되었습니다.
                        </Text>
                        <Button type="primary" size="large" onClick={handleComplete} style={{ marginTop: 24 }}>
                            목록으로 돌아가기
                        </Button>
                    </Flex>
                );

            default:
                return null;
        }
    };

    return (
        <div style={{ padding: '24px', minHeight: '100vh' }}>
            <Breadcrumb style={{ marginBottom: 16 }}>
                <Breadcrumb.Item>
                    <HomeOutlined />
                </Breadcrumb.Item>
                <Breadcrumb.Item>신규</Breadcrumb.Item>
                <Breadcrumb.Item>벌크 문서 관리</Breadcrumb.Item>
                <Breadcrumb.Item>{university?.universityName}</Breadcrumb.Item>
            </Breadcrumb>

            <Title level={2} style={{ marginBottom: 24 }}>
                문서 업로드 - {university?.universityName}
            </Title>

            <Card>
                <div style={{ padding: '0 96px', marginBottom: 48 }}>
                    <Steps current={currentStep} items={steps} />
                </div>

                <div style={{ minHeight: 400 }}>
                    {renderStepContent()}
                </div>
            </Card>
        </div>
    );
};

export default BulkDocumentUploadWorkflowPage;
