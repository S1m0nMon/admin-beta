import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import DashboardPage from './pages/DashboardPage';
import UserListPage from './pages/UserListPage';
import UserDetailPage from './pages/UserDetailPage';
import DocumentReviewPage from './pages/DocumentReviewPage';
import DocumentIssuePage from './pages/DocumentIssuePage';
import PassportInputPage from './pages/PassportInputPage';
import AddressInputPage from './pages/AddressInputPage';
import ReceiptNumberInputPage from './pages/ReceiptNumberInputPage';
import ForeignerRegistrationInquiryPage from './pages/ForeignerRegistrationInquiryPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
            <Route path="smart-cms" element={<Navigate to="/smart-cms/department-settings" replace />} />
            <Route path="smart-cms/department-settings" element={<div>대학 부처별 설정 페이지</div>} />
            <Route path="user-management" element={<UserListPage />} />
            <Route path="user-management/:userId" element={<UserDetailPage />} />
            <Route path="residence-admin" element={<Navigate to="/residence-admin/document-issue" replace />} />
        <Route path="residence-admin/document-issue" element={<DocumentIssuePage />} />
        <Route path="residence-admin/submit-review" element={<DocumentReviewPage />} />
        <Route path="residence-admin/school-review" element={<div>학교 서류 검토 페이지</div>} />
            <Route path="residence-admin/data-input" element={<Navigate to="/residence-admin/data-input/passport" replace />} />
            <Route path="residence-admin/data-input/passport" element={<PassportInputPage />} />
            <Route path="residence-admin/data-input/address" element={<AddressInputPage />} />
            <Route path="residence-admin/data-input/receipt-number" element={<ReceiptNumberInputPage />} />
            <Route path="residence-admin/data-input/foreigner-registration" element={<ForeignerRegistrationInquiryPage />} />
        <Route path="residence-admin/event-settings" element={<div>이벤트 설정 페이지</div>} />
        <Route path="mobile" element={<div>모바일 페이지</div>} />
        <Route path="convenience-service" element={<div>편의 서비스 페이지</div>} />
      </Route>
    </Routes>
  );
}

export default App;
