import React, { useState } from 'react';
import { Typography, Card, Input, Button, Table, Space, Tag, Collapse, Select, Checkbox, Row, Col } from 'antd';
import { SearchOutlined, DownloadOutlined, FilterOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;
const { Panel } = Collapse;
const { Option } = Select;

interface ApplicationRecord {
    key: string;
    id: number;
    name: string;
    email: string;
    university: string;
    status: string;
    createdDate: string;
}

const SupplementalDocumentListPage: React.FC = () => {
    const navigate = useNavigate();
    const [emailSearch, setEmailSearch] = useState<string>('');
    const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
    const [selectedUniversity, setSelectedUniversity] = useState<string>('');

    // Mock data
    const mockData: ApplicationRecord[] = [
        {
            key: '1',
            id: 1093,
            name: '김철수',
            email: 'kim@example.com',
            university: '서울대학교',
            status: '보완 요청',
            createdDate: '2024-11-15',
        },
        {
            key: '2',
            id: 1092,
            name: '이영희',
            email: 'lee@example.com',
            university: '연세대학교',
            status: '검토 대기',
            createdDate: '2024-11-14',
        },
        {
            key: '3',
            id: 1091,
            name: '박민수',
            email: 'park@example.com',
            university: '고려대학교',
            status: '승인',
            createdDate: '2024-11-13',
        },
        {
            key: '4',
            id: 1090,
            name: '최지원',
            email: 'choi@example.com',
            university: '서울대학교',
            status: '반려',
            createdDate: '2024-11-12',
        },
        {
            key: '5',
            id: 1089,
            name: '정수진',
            email: 'jung@example.com',
            university: '카이스트',
            status: '검토 대기',
            createdDate: '2024-11-11',
        },
    ];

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

    const columns: ColumnsType<ApplicationRecord> = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: 100,
            render: (id: number) => (
                <a
                    onClick={() => navigate(`/residence-admin/supplemental-request/${id}`)}
                    style={{ color: '#1890ff', cursor: 'pointer' }}
                >
                    {id}
                </a>
            ),
        },
        {
            title: '이름',
            dataIndex: 'name',
            key: 'name',
            width: 120,
        },
        {
            title: '이메일',
            dataIndex: 'email',
            key: 'email',
        },
        {
            title: '대학교',
            dataIndex: 'university',
            key: 'university',
            width: 150,
        },
        {
            title: '상태',
            dataIndex: 'status',
            key: 'status',
            width: 120,
            render: (status: string) => (
                <Tag color={getStatusColor(status)}>{status}</Tag>
            ),
        },
        {
            title: '생성일',
            dataIndex: 'createdDate',
            key: 'createdDate',
            width: 120,
        },
        {
            title: '작업',
            key: 'action',
            width: 100,
            render: (_, record) => (
                <Button
                    type="link"
                    size="small"
                    onClick={() => navigate(`/residence-admin/supplemental-request/${record.id}`)}
                >
                    상세보기
                </Button>
            ),
        },
    ];

    const handleApplyFilters = () => {
        console.log('Applying filters:', { emailSearch, selectedStatus, selectedUniversity });
    };

    const handleResetFilters = () => {
        setEmailSearch('');
        setSelectedStatus([]);
        setSelectedUniversity('');
    };

    const handleExcelDownload = () => {
        console.log('Downloading Excel...');
    };

    const filteredData = mockData.filter((record) => {
        const emailMatch = emailSearch ? record.email.toLowerCase().includes(emailSearch.toLowerCase()) : true;
        const statusMatch = selectedStatus.length > 0 ? selectedStatus.includes(record.status) : true;
        const universityMatch = selectedUniversity ? record.university === selectedUniversity : true;
        return emailMatch && statusMatch && universityMatch;
    });

    return (
        <div style={{ padding: '24px' }}>
            <Title level={2} style={{ marginBottom: 24 }}>
                출입국 보완서류 관리
            </Title>

            <Card style={{ marginBottom: 16 }}>
                <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    {/* Email Search */}
                    <div>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>
                            이메일 검색
                        </Text>
                        <Input
                            placeholder="이메일을 입력하세요"
                            prefix={<SearchOutlined />}
                            value={emailSearch}
                            onChange={(e) => setEmailSearch(e.target.value)}
                            size="large"
                            style={{ maxWidth: 400 }}
                        />
                    </div>

                    {/* Collapsible Filters */}
                    <Collapse
                        bordered={false}
                        style={{ background: '#fafafa' }}
                        expandIcon={({ isActive }) => <FilterOutlined rotate={isActive ? 90 : 0} />}
                    >
                        <Panel header="필터" key="1">
                            <Space direction="vertical" style={{ width: '100%' }} size="middle">
                                <Row gutter={16}>
                                    <Col span={8}>
                                        <Text strong style={{ display: 'block', marginBottom: 8 }}>
                                            상태
                                        </Text>
                                        <Checkbox.Group
                                            options={[
                                                { label: '검토 대기', value: '검토 대기' },
                                                { label: '승인', value: '승인' },
                                                { label: '반려', value: '반려' },
                                                { label: '보완 요청', value: '보완 요청' },
                                            ]}
                                            value={selectedStatus}
                                            onChange={(values) => setSelectedStatus(values as string[])}
                                        />
                                    </Col>
                                    <Col span={8}>
                                        <Text strong style={{ display: 'block', marginBottom: 8 }}>
                                            대학교
                                        </Text>
                                        <Select
                                            placeholder="대학교 선택"
                                            value={selectedUniversity}
                                            onChange={setSelectedUniversity}
                                            style={{ width: '100%' }}
                                            allowClear
                                        >
                                            <Option value="서울대학교">서울대학교</Option>
                                            <Option value="연세대학교">연세대학교</Option>
                                            <Option value="고려대학교">고려대학교</Option>
                                            <Option value="카이스트">카이스트</Option>
                                        </Select>
                                    </Col>
                                </Row>

                                <Space>
                                    <Button type="primary" onClick={handleApplyFilters}>
                                        적용
                                    </Button>
                                    <Button onClick={handleResetFilters}>
                                        초기화
                                    </Button>
                                </Space>
                            </Space>
                        </Panel>
                    </Collapse>
                </Space>
            </Card>

            {/* Results Summary and Actions */}
            <Card style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text strong style={{ fontSize: 16 }}>
                        총 {filteredData.length}건
                    </Text>
                    <Button
                        type="primary"
                        icon={<DownloadOutlined />}
                        onClick={handleExcelDownload}
                    >
                        Excel 다운로드
                    </Button>
                </div>
            </Card>

            {/* Data Table */}
            <Card>
                <Table
                    columns={columns}
                    dataSource={filteredData}
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `총 ${total}건`,
                    }}
                    onRow={(record) => ({
                        onClick: () => navigate(`/residence-admin/supplemental-request/${record.id}`),
                        style: { cursor: 'pointer' },
                    })}
                />
            </Card>
        </div>
    );
};

export default SupplementalDocumentListPage;
