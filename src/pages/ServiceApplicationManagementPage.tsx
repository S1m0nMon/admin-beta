import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Typography, Card, Input, Button, Table, Select, Checkbox, Collapse, Row, Col, Tag, Dropdown, Space } from 'antd';
import { SearchOutlined, DownloadOutlined, FilterOutlined, DownOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { MenuProps } from 'antd';

const { Title, Text } = Typography;
const { Panel } = Collapse;
const { Option } = Select;

interface ServiceApplicationRecord {
    key: string;
    id: number;
    name: string;
    email: string;
    studentId: string;
    status: string;
    supplementalRequest: string;
    reviewing: number;
    approved: number;
    pending: number;
    round: string;
    university: string;
    degreeType: string;
    serialNumber: string;
    paymentStatus: boolean;
    feeStatus: boolean;
    note: string;
}

const ServiceApplicationManagementPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchField, setSearchField] = useState<string>('이메일');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [selectedDegreeTypes, setSelectedDegreeTypes] = useState<string[]>([]);
    const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
    const [selectedRounds, setSelectedRounds] = useState<string[]>([]);
    const [paymentComplete, setPaymentComplete] = useState<boolean>(false);
    const [serialAssigned, setSerialAssigned] = useState<boolean>(false);
    const [feePayment, setFeePayment] = useState<boolean>(false);
    const [supplementalRequest, setSupplementalRequest] = useState<boolean>(false);
    const [immigrationSupplementalRequest, setImmigrationSupplementalRequest] = useState<boolean>(false);

    // Mock data
    const mockData: ServiceApplicationRecord[] = Array.from({ length: 15 }, (_, i) => ({
        key: `${1093 - i}`,
        id: 1093 - i,
        name: i % 3 === 0 ? 'HONG********' : i % 3 === 1 ? 'PHAN********' : 'KIM *****',
        email: i % 2 === 0 ? 'hy****@test.com' : 'fi****@aaa.com',
        studentId: i % 4 === 0 ? '-' : '25252525',
        status: i % 3 === 0 ? '서류 검토 중' : i % 3 === 1 ? '출력 대기' : '출력 완료',
        supplementalRequest: '-',
        reviewing: i % 5 === 0 ? 2 : i % 5 === 1 ? 4 : i % 5 === 2 ? 3 : 0,
        approved: i % 4 === 0 ? 0 : i % 4 === 1 ? 5 : i % 4 === 2 ? 1 : 2,
        pending: i % 3 === 0 ? 4 : i % 3 === 1 ? 2 : 1,
        round: '1차',
        university: i % 5 === 0 ? '전남대' : '테스트용',
        degreeType: i % 2 === 0 ? '학위' : '교환학생',
        serialNumber: i % 6 === 0 ? '25Q4_TEST_EXCHANGE_023' : '-',
        paymentStatus: i % 7 === 0,
        feeStatus: i % 8 === 0,
        note: i % 10 === 0 ? '보기' : '-',
    }));

    const getDocumentMenuItems = (count: number, color: string): MenuProps['items'] => {
        return Array.from({ length: count }, (_, i) => ({
            key: `${i + 1}`,
            label: `문서 ${i + 1}`,
        }));
    };

    const columns: ColumnsType<ServiceApplicationRecord> = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: 100,
            fixed: 'left',
            render: (id: number) => (
                <Button type="link" size="small" onClick={() => navigate(`/service-application-management/${id}`)}>
                    {id}
                </Button>
            ),
        },
        {
            title: '이름',
            dataIndex: 'name',
            key: 'name',
            width: 200,
            fixed: 'left',
            render: (name: string) => (
                <Text style={{ userSelect: 'all', whiteSpace: 'nowrap' }}>{name}</Text>
            ),
        },
        {
            title: '이메일',
            dataIndex: 'email',
            key: 'email',
            width: 200,
            fixed: 'left',
            render: (email: string) => (
                <Text style={{ userSelect: 'all', whiteSpace: 'nowrap' }}>{email}</Text>
            ),
        },
        {
            title: '학번',
            dataIndex: 'studentId',
            key: 'studentId',
            width: 120,
        },
        {
            title: '진행상황',
            dataIndex: 'status',
            key: 'status',
            width: 120,
            render: (status: string) => (
                <Tag color="blue" style={{ cursor: 'pointer' }}>
                    {status}
                </Tag>
            ),
        },
        {
            title: '보완 요청',
            dataIndex: 'supplementalRequest',
            key: 'supplementalRequest',
            width: 100,
        },
        {
            title: '검토중',
            dataIndex: 'reviewing',
            key: 'reviewing',
            width: 100,
            render: (count: number) =>
                count > 0 ? (
                    <Dropdown menu={{ items: getDocumentMenuItems(count, 'blue') }} trigger={['click']}>
                        <Button size="small" shape="round" style={{ backgroundColor: '#1890ff', color: 'white', border: 'none' }}>
                            {count} <DownOutlined />
                        </Button>
                    </Dropdown>
                ) : (
                    '-'
                ),
        },
        {
            title: '승인',
            dataIndex: 'approved',
            key: 'approved',
            width: 100,
            render: (count: number) =>
                count > 0 ? (
                    <Dropdown menu={{ items: getDocumentMenuItems(count, 'green') }} trigger={['click']}>
                        <Button size="small" shape="round" style={{ backgroundColor: '#52c41a', color: 'white', border: 'none' }}>
                            {count} <DownOutlined />
                        </Button>
                    </Dropdown>
                ) : (
                    '-'
                ),
        },
        {
            title: '제출 대기',
            dataIndex: 'pending',
            key: 'pending',
            width: 100,
            render: (count: number) =>
                count > 0 ? (
                    <Dropdown menu={{ items: getDocumentMenuItems(count, 'gold') }} trigger={['click']}>
                        <Button size="small" shape="round" style={{ backgroundColor: '#faad14', color: 'white', border: 'none' }}>
                            {count} <DownOutlined />
                        </Button>
                    </Dropdown>
                ) : (
                    '-'
                ),
        },
        {
            title: '차수',
            dataIndex: 'round',
            key: 'round',
            width: 70,
            align: 'center',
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
            render: (type: string) => (
                <Tag color={type === '학위' ? 'blue' : 'green'}>{type}</Tag>
            ),
        },
        {
            title: '연번',
            dataIndex: 'serialNumber',
            key: 'serialNumber',
            width: 200,
        },
        {
            title: '결제여부',
            dataIndex: 'paymentStatus',
            key: 'paymentStatus',
            width: 100,
            align: 'center',
            render: (status: boolean) =>
                status ? (
                    <CheckCircleOutlined style={{ color: '#52c41a' }} />
                ) : (
                    <CloseCircleOutlined style={{ color: '#d9d9d9' }} />
                ),
        },
        {
            title: '관납료',
            dataIndex: 'feeStatus',
            key: 'feeStatus',
            width: 80,
            align: 'center',
            render: (status: boolean) =>
                status ? (
                    <CheckCircleOutlined style={{ color: '#52c41a' }} />
                ) : (
                    <CloseCircleOutlined style={{ color: '#d9d9d9' }} />
                ),
        },
        {
            title: '비고',
            dataIndex: 'note',
            key: 'note',
            width: 100,
            align: 'center',
            render: (note: string) =>
                note !== '-' ? (
                    <Button type="link" size="small">
                        {note}
                    </Button>
                ) : (
                    '-'
                ),
        },
    ];

    const handleResetFilters = () => {
        setSearchQuery('');
        setSelectedDegreeTypes([]);
        setSelectedStatuses([]);
        setSelectedRounds([]);
        setPaymentComplete(false);
        setSerialAssigned(false);
        setFeePayment(false);
        setSupplementalRequest(false);
        setImmigrationSupplementalRequest(false);
    };

    const handleExcelDownload = () => {
        console.log('Downloading Excel...');
    };

    return (
        <div style={{ padding: '24px' }}>
            <Card style={{ marginBottom: 16 }}>
                <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <Title level={4} style={{ margin: 0 }}>
                        신규 서비스 신청자 관리
                    </Title>

                    <Card size="small">
                        <Row gutter={16}>
                            <Col xs={24} sm={4} md={4} lg={4}>
                                <Select
                                    value={searchField}
                                    onChange={setSearchField}
                                    style={{ width: '100%' }}
                                    allowClear
                                >
                                    <Option value="이메일">이메일</Option>
                                    <Option value="이름">이름</Option>
                                    <Option value="학번">학번</Option>
                                </Select>
                            </Col>
                            <Col xs={24} sm={20} md={20} lg={20}>
                                <Input.Search
                                    placeholder="이메일로 검색"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    enterButton={<SearchOutlined />}
                                />
                            </Col>
                        </Row>
                    </Card>

                    <Collapse style={{ backgroundColor: 'white' }}>
                        <Panel header="필터" key="1">
                            <Space direction="vertical" style={{ width: '100%' }} size="middle">
                                <Row gutter={16}>
                                    <Col xs={24} sm={10} md={10} lg={10}>
                                        <Select
                                            mode="multiple"
                                            placeholder="학위구분"
                                            value={selectedDegreeTypes}
                                            onChange={setSelectedDegreeTypes}
                                            style={{ width: '100%' }}
                                        >
                                            <Option value="학위">학위</Option>
                                            <Option value="교환학생">교환학생</Option>
                                        </Select>
                                    </Col>
                                    <Col xs={24} sm={10} md={10} lg={10}>
                                        <Select
                                            mode="multiple"
                                            placeholder="진행상태"
                                            value={selectedStatuses}
                                            onChange={setSelectedStatuses}
                                            style={{ width: '100%' }}
                                        >
                                            <Option value="서류 검토 중">서류 검토 중</Option>
                                            <Option value="출력 대기">출력 대기</Option>
                                            <Option value="출력 완료">출력 완료</Option>
                                        </Select>
                                    </Col>
                                    <Col xs={24} sm={4} md={4} lg={4}>
                                        <Select
                                            mode="multiple"
                                            placeholder="차수"
                                            value={selectedRounds}
                                            onChange={setSelectedRounds}
                                            style={{ width: '100%' }}
                                        >
                                            <Option value="1차">1차</Option>
                                            <Option value="2차">2차</Option>
                                            <Option value="3차">3차</Option>
                                        </Select>
                                    </Col>
                                </Row>

                                <Row gutter={16}>
                                    <Col xs={24} sm={4} md={4} lg={4}>
                                        <Checkbox checked={paymentComplete} onChange={(e) => setPaymentComplete(e.target.checked)}>
                                            결제완료
                                        </Checkbox>
                                    </Col>
                                    <Col xs={24} sm={4} md={4} lg={4}>
                                        <Checkbox checked={serialAssigned} onChange={(e) => setSerialAssigned(e.target.checked)}>
                                            출입국 연번 부여
                                        </Checkbox>
                                    </Col>
                                    <Col xs={24} sm={4} md={4} lg={4}>
                                        <Checkbox checked={feePayment} onChange={(e) => setFeePayment(e.target.checked)}>
                                            관납료 납부
                                        </Checkbox>
                                    </Col>
                                    <Col xs={24} sm={4} md={4} lg={4}>
                                        <Checkbox checked={supplementalRequest} onChange={(e) => setSupplementalRequest(e.target.checked)}>
                                            보완 요청
                                        </Checkbox>
                                    </Col>
                                    <Col xs={24} sm={4} md={4} lg={4}>
                                        <Checkbox checked={immigrationSupplementalRequest} onChange={(e) => setImmigrationSupplementalRequest(e.target.checked)}>
                                            출입국 보완
                                        </Checkbox>
                                    </Col>
                                </Row>

                                <Row gutter={16}>
                                    <Col xs={24} sm={12} md={8} lg={4}>
                                        <Button icon={<FilterOutlined />} onClick={handleResetFilters}>
                                            필터 초기화
                                        </Button>
                                    </Col>
                                </Row>
                            </Space>
                        </Panel>
                    </Collapse>
                </Space>
            </Card>

            <Card>
                <Space direction="vertical" style={{ width: '100%' }} size="small">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Space size="small">
                            <Text strong>사용자 목록</Text>
                            <Text type="secondary">389건</Text>
                        </Space>
                        <Button type="primary" size="small" icon={<DownloadOutlined />} onClick={handleExcelDownload}>
                            Excel 다운로드
                        </Button>
                    </div>

                    <Table
                        columns={columns}
                        dataSource={mockData}
                        scroll={{ x: 1600 }}
                        pagination={{
                            pageSize: 15,
                            total: 389,
                            showTotal: (total) => `총 ${total}건`,
                            position: ['bottomCenter'],
                        }}
                    />
                </Space>
            </Card>
        </div>
    );
};

export default ServiceApplicationManagementPage;
