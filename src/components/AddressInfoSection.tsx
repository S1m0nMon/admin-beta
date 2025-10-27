import React from 'react';
import { Card, Row, Col, Form, Input } from 'antd';

interface AddressInfoProps {
  user: any;
  form: any;
}

const AddressInfoSection: React.FC<AddressInfoProps> = ({ user, form }) => {
  return (
    <Card title="주소 정보 수정" size="small">
      <Form form={form} layout="vertical">
        <Row gutter={[16, 16]}>
          <Col xs={24}>
            <Form.Item
              name="address"
              label="주소"
              rules={[{ required: true, message: '주소를 입력해주세요' }]}
            >
              <Input.TextArea 
                rows={4} 
                placeholder="상세 주소를 입력하세요"
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="phone"
              label="연락처"
              rules={[{ required: true, message: '연락처를 입력해주세요' }]}
            >
              <Input placeholder="연락처를 입력하세요" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="email"
              label="이메일"
              rules={[
                { required: true, message: '이메일을 입력해주세요' },
                { type: 'email', message: '올바른 이메일 형식이 아닙니다' }
              ]}
            >
              <Input placeholder="이메일을 입력하세요" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Card>
  );
};

export default AddressInfoSection;
