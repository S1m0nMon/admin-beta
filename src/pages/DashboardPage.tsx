import React from 'react';
import { Card, Row, Col, Statistic, Typography } from 'antd';
import { UserOutlined, FileTextOutlined, DatabaseOutlined, CalendarOutlined } from '@ant-design/icons';

const { Title } = Typography;

const DashboardPage: React.FC = () => {
  return (
    <div>
      <Title level={2}>대시보드</Title>
      
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="총 사용자"
              value={1128}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="대기 중인 서류"
              value={93}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="데이터 처리량"
              value={1128}
              prefix={<DatabaseOutlined />}
              suffix="GB"
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="이벤트 수"
              value={93}
              prefix={<CalendarOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="최근 활동" size="small">
            <p>• 새로운 사용자 5명이 가입했습니다</p>
            <p>• 서류 검토 완료: 12건</p>
            <p>• 시스템 업데이트 완료</p>
            <p>• 데이터 백업 완료</p>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="시스템 상태" size="small">
            <p>• 서버 상태: 정상</p>
            <p>• 데이터베이스: 정상</p>
            <p>• API 응답 시간: 120ms</p>
            <p>• 디스크 사용량: 65%</p>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
