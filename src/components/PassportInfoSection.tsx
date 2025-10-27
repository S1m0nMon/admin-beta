import React from 'react';
import { Card, Row, Col, Form, Input, Button } from 'antd';
import { UserOutlined, UploadOutlined } from '@ant-design/icons';

interface PassportInfoProps {
  user: any;
  form: any;
}

const PassportInfoSection: React.FC<PassportInfoProps> = ({ user, form }) => {
  return (
    <Card title="여권 정보 수정" size="small">
      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: '100%',
              height: '300px',
              border: '2px dashed #d9d9d9',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#fafafa',
              marginBottom: '16px',
              overflow: 'hidden'
            }}>
              <div style={{ textAlign: 'center', color: '#8c8c8c' }}>
                <UserOutlined style={{ fontSize: '48px', marginBottom: '8px' }} />
                <div>여권 사본</div>
                <div style={{ fontSize: '12px' }}>사용자가 제출한 여권 이미지</div>
              </div>
            </div>
            <Button type="primary" icon={<UploadOutlined />} size="small">
              이미지 새로고침
            </Button>
          </div>
        </Col>
        <Col xs={24} md={16}>
          <Form form={form} layout="vertical">
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="lastName"
                  label="성"
                  rules={[{ required: true, message: '성을 입력해주세요' }]}
                >
                  <Input placeholder="성을 입력하세요" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="firstName"
                  label="이름"
                  rules={[{ required: true, message: '이름을 입력해주세요' }]}
                >
                  <Input placeholder="이름을 입력하세요" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="passportNumber"
                  label="여권번호"
                  rules={[{ required: true, message: '여권번호를 입력해주세요' }]}
                >
                  <Input placeholder="여권번호를 입력하세요" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="birthDate"
                  label="생년월일"
                  rules={[{ required: true, message: '생년월일을 입력해주세요' }]}
                >
                  <Input placeholder="YYYY-MM-DD" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="passportExpiry"
                  label="여권만료일"
                  rules={[{ required: true, message: '여권만료일을 입력해주세요' }]}
                >
                  <Input placeholder="YYYY-MM-DD" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="passportIssueDate"
                  label="여권발급일"
                  rules={[{ required: true, message: '여권발급일을 입력해주세요' }]}
                >
                  <Input placeholder="YYYY-MM-DD" />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Col>
      </Row>
    </Card>
  );
};

export default PassportInfoSection;
