import React from 'react';
import { Typography, Card } from 'antd';

const { Title, Paragraph } = Typography;

const DashboardPage: React.FC = () => {
  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <Title level={2}>홈</Title>
        <Paragraph>
          관리자 페이지에 오신 것을 환영합니다.
          <br />
          왼쪽 메뉴를 통해 원하는 기능을 이용하실 수 있습니다.
        </Paragraph>
      </Card>
    </div>
  );
};

export default DashboardPage;
