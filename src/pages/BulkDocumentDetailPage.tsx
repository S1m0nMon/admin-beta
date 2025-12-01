import React from 'react';
import { Typography, Card, Descriptions, Table, Button, Space } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';

const { Title } = Typography;

interface ApplicantRow {
    key: string;
    name: string;
    studentId: string;
    status: string;
    submittedDate: string;
}

const BulkDocumentDetailPage: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    // Mock Data
    const applicants: ApplicantRow[] = [
        {
            key: '1',
            name: '김철수',
            studentId: '2024001',
            status: '제출완료',
            submittedDate: '2024-01-15',
        },
        {
            key: '2',
            name: '이영희',
            studentId: '2024002',
            status: '검토중',
            submittedDate: '2024-01-16',
        },
    ];

    const columns = [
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
            title: '상태',
            dataIndex: 'status',
            key: 'status',
        },
        {
            title: '제출일',
            dataIndex: 'submittedDate',
            key: 'submittedDate',
        },
    ];

    return (
        <div style={{ padding: '24px' }}>
            <Space style={{ marginBottom: '16px' }}>
                <Button
                    icon={<ArrowLeftOutlined />}
                    onClick={() => navigate('/residence-admin/new/bulk-doc-upload')}
                >
                    목록으로
                </Button>
            </Space>

            <Title level={2}>벌크 문서 상세</Title>

            <Card style={{ marginBottom: '16px' }}>
                <Descriptions title="기본 정보" bordered column={2}>
                    <Descriptions.Item label="학교명">가천대</Descriptions.Item>
                    <Descriptions.Item label="캠퍼스코드">UNIV_GACHON</Descriptions.Item>
                    <Descriptions.Item label="학과코드">UNIV_DEPT_GACHON</Descriptions.Item>
                    <Descriptions.Item label="학과타입">DEGREE</Descriptions.Item>
                    <Descriptions.Item label="문서 수령일">-</Descriptions.Item>
                    <Descriptions.Item label="신청자 수">3</Descriptions.Item>
                </Descriptions>
            </Card>

            <Card>
                <Title level={4}>신청자 목록</Title>
                <Table columns={columns} dataSource={applicants} />
            </Card>
        </div>
    );
};

export default BulkDocumentDetailPage;
