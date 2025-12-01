import React, { useState } from 'react';
import { Typography, Card, Input, Select, Button, Table, Space, Tag } from 'antd';
import { SearchOutlined, FilterOutlined, UploadOutlined, RightOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;
const { Option } = Select;

interface BulkDocRow {
    key: string;
    universityName: string;
    departmentType: string;
    applicantCount: number;
}

const BulkDocumentUploadPage: React.FC = () => {
    const navigate = useNavigate();
    const [year, setYear] = useState<string>('2024');
    const [quarter, setQuarter] = useState<string>('1');

    // Mock Data
    const data: BulkDocRow[] = [
        {
            key: '1',
            universityName: '가천대',
            departmentType: 'DEGREE',
            applicantCount: 3,
        },
        {
            key: '2',
            universityName: '서울대',
            departmentType: 'DEGREE',
            applicantCount: 10,
        },
    ];

    const handleUploadClick = (record: BulkDocRow) => {
        navigate(`/residence-admin/new/bulk-doc-upload/${record.key}/upload`, {
            state: { university: record }
        });
    };

    const columns = [
        {
            title: '학교명',
            dataIndex: 'universityName',
            key: 'universityName',
        },
        {
            title: '학과타입',
            dataIndex: 'departmentType',
            key: 'departmentType',
            render: (text: string) => <Tag color="blue">{text}</Tag>,
        },
        {
            title: '신청자 수',
            dataIndex: 'applicantCount',
            key: 'applicantCount',
        },
        {
            title: 'Action',
            key: 'action',
            render: (_: any, record: BulkDocRow) => (
                <Space size="middle">
                    <Button
                        type="primary"
                        icon={<UploadOutlined />}
                        onClick={() => handleUploadClick(record)}
                    >
                        문서 업로드
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <div style={{ padding: '24px' }}>
            <div style={{ marginBottom: '16px' }}>
                <Title level={2}>벌크 문서 업로드</Title>
            </div>

            <Card size="small" style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span>년</span>
                        <Input
                            value={year}
                            onChange={(e) => setYear(e.target.value)}
                            style={{ width: 100 }}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span>분기</span>
                        <Input
                            value={quarter}
                            onChange={(e) => setQuarter(e.target.value)}
                            style={{ width: 100 }}
                        />
                    </div>
                    <Button type="primary" icon={<SearchOutlined />}>
                        조회
                    </Button>
                    <Button icon={<FilterOutlined />}>
                        필터
                    </Button>
                </div>
            </Card>

            <Table
                columns={columns}
                dataSource={data}
            />
        </div>
    );
};

export default BulkDocumentUploadPage;
