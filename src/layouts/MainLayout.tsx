import React from 'react';
import { Layout, Menu } from 'antd';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import {
  DashboardOutlined,
  UserOutlined,
  FileTextOutlined,
  DatabaseOutlined,
  CalendarOutlined,
  NotificationOutlined,
} from '@ant-design/icons';

const { Sider, Header, Content } = Layout;

const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: '대시보드',
      disabled: true,
    },
    {
      key: '/smart-cms',
      icon: <DatabaseOutlined />,
      label: '스마트 CMS',
      disabled: true,
      children: [
        {
          key: '/smart-cms/department-settings',
          label: '대학 부처별 설정',
          disabled: true,
        },
      ],
    },
    {
      key: '/user-management',
      icon: <UserOutlined />,
      label: '서비스 신청 관리',
    },
    {
      key: '/residence-admin',
      icon: <FileTextOutlined />,
      label: '체류 행정',
      children: [
        {
          key: '/residence-admin/document-issue',
          label: '서류 출력',
        },
        {
          key: '/residence-admin/submit-review',
          label: '제출 서류 검토',
          disabled: true,
        },
        {
          key: '/residence-admin/school-review',
          label: '학교 서류 검토',
          disabled: true,
        },
        {
          key: '/residence-admin/data-input',
          label: '데이터 입력',
          children: [
            { key: '/residence-admin/data-input/passport', label: '여권 정보 입력' },
            { key: '/residence-admin/data-input/address', label: '주소 정보 입력' },
            { key: '/residence-admin/data-input/receipt-number', label: '영수번호 입력' },
            { key: '/residence-admin/data-input/foreigner-registration', label: '외국인등록번호 조회' },
          ],
        },
        {
          key: '/residence-admin/event-settings',
          label: '이벤트 설정',
          disabled: true,
        },
      ],
    },
    {
      key: '/mobile',
      icon: <CalendarOutlined />,
      label: '모바일',
      disabled: true,
    },
    {
      key: '/convenience-service',
      icon: <NotificationOutlined />,
      label: '편의 서비스',
      disabled: true,
    },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const getCurrentPageTitle = () => {
    const currentPath = location.pathname;
    
    // 1depth 메뉴에서 찾기
    const parentMenu = menuItems.find(item => item.key === currentPath);
    if (parentMenu) {
      return parentMenu.label;
    }
    
    // 2depth 메뉴에서 찾기
    for (const menu of menuItems) {
      if (menu.children) {
        const childMenu = menu.children.find(child => child.key === currentPath);
        if (childMenu) {
          return childMenu.label;
        }
      }
    }
    
    return '관리자 페이지';
  };

  return (
    <Layout style={{ minHeight: '100vh', width: '100%' }}>
      <Sider
        width={250}
        style={{
          background: '#fff',
          boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
          position: 'fixed',
          height: '100vh',
          left: 0,
          top: 0,
          zIndex: 1000,
        }}
      >
        <div
          style={{
            height: '64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid #f0f0f0',
            fontSize: '18px',
            fontWeight: 'bold',
            color: '#1890ff',
          }}
        >
          Admin Panel
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          style={{
            borderRight: 0,
            marginTop: '16px',
          }}
        />
      </Sider>
      <Layout style={{ 
        marginLeft: '250px', 
        minHeight: '100vh', 
        width: 'calc(100vw - 250px)',
        maxWidth: 'none',
        flex: '1 1 auto',
      }}>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '64px',
            lineHeight: '64px',
            position: 'fixed',
            top: 0,
            right: 0,
            left: '250px',
            width: 'calc(100vw - 250px)',
            maxWidth: 'none',
            zIndex: 999,
          }}
        >
          <h2 style={{ margin: 0, color: '#262626' }}>
            {getCurrentPageTitle()}
          </h2>
          <div style={{ color: '#8c8c8c' }}>
            관리자님, 안녕하세요!
          </div>
        </Header>
        <Content
          style={{
            margin: '24px',
            padding: '24px',
            background: '#fff',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            minHeight: 'calc(100vh - 112px)',
            marginTop: '88px',
            overflow: 'auto',
            width: 'calc(100vw - 298px)',
            maxWidth: 'none',
            flex: '1 1 auto',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
