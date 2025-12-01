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
import BulkDocumentUploadPage from './pages/BulkDocumentUploadPage';
import BulkDocumentDetailPage from './pages/BulkDocumentDetailPage';
import BulkDocumentUploadWorkflowPage from './pages/BulkDocumentUploadWorkflowPage';
import SupplementalDocumentListPage from './pages/SupplementalDocumentListPage';
import SupplementalDocumentDetailPage from './pages/SupplementalDocumentDetailPage';
import ServiceApplicationManagementPage from './pages/ServiceApplicationManagementPage';
import ServiceApplicationDetailPage from './pages/ServiceApplicationDetailPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />

        <Route path="user-management" element={<UserListPage />} />
        <Route path="user-management/:userId" element={<UserDetailPage />} />

        <Route path="smart-cms" element={<Navigate to="/smart-cms/department-settings" replace />} />
        <Route path="smart-cms/department-settings" element={<div>학위부처 관리 페이지</div>} />
        <Route path="smart-cms/account-management" element={<div>i-SIMS 계정 관리 페이지</div>} />

        <Route path="help-center" element={<Navigate to="/help-center/faq" replace />} />
        <Route path="help-center/faq" element={<div>FAQ 페이지</div>} />
        <Route path="help-center/inquiry-type" element={<div>문의 유형 페이지</div>} />

        <Route path="service-application-management" element={<ServiceApplicationManagementPage />} />
        <Route path="service-application-management/:id" element={<ServiceApplicationDetailPage />} />

        <Route path="residence-admin" element={<Navigate to="/residence-admin/new" replace />} />
        <Route path="residence-admin/new" element={<div>신규 페이지</div>} />
        <Route path="residence-admin/new/bulk-doc-upload" element={<BulkDocumentUploadPage />} />
        <Route path="residence-admin/new/bulk-doc-upload/:id/upload" element={<BulkDocumentUploadWorkflowPage />} />
        <Route path="residence-admin/new/bulk-doc-upload/:id" element={<BulkDocumentDetailPage />} />
        <Route path="residence-admin/extension" element={<div>연장 페이지</div>} />
        <Route path="residence-admin/e-civil-service" element={<div>전자민원 페이지</div>} />
        <Route path="residence-admin/submit-review" element={<DocumentReviewPage />} />
        <Route path="residence-admin/review-assignment" element={<div>문서 검토 할당 페이지</div>} />
        <Route path="residence-admin/document-issue" element={<DocumentIssuePage />} />
        <Route path="residence-admin/supplemental-request" element={<SupplementalDocumentListPage />} />
        <Route path="residence-admin/supplemental-request/:id" element={<SupplementalDocumentDetailPage />} />

        <Route path="residence-admin/data-input" element={<Navigate to="/residence-admin/data-input/passport" replace />} />
        <Route path="residence-admin/data-input/passport" element={<PassportInputPage />} />
        <Route path="residence-admin/data-input/address" element={<AddressInputPage />} />
        <Route path="residence-admin/data-input/receipt-number" element={<ReceiptNumberInputPage />} />
        <Route path="residence-admin/data-input/foreigner-registration" element={<ForeignerRegistrationInquiryPage />} />

        <Route path="mobile" element={<Navigate to="/mobile/internal-opening" replace />} />
        <Route path="mobile/internal-opening" element={<div>내부 개통 페이지</div>} />
        <Route path="mobile/external-opening" element={<div>외부 개통 페이지</div>} />

        <Route path="banner-campaign" element={<div>배너 캠페인 관리 페이지</div>} />

        <Route path="convenience-service" element={<Navigate to="/convenience-service/insurance-exemption" replace />} />
        <Route path="convenience-service/insurance-exemption" element={<div>건강보험 면제 페이지</div>} />

        <Route path="cms-tools-legacy" element={<div>CMS 도구 (legacy) 페이지</div>} />
      </Route>
    </Routes>
  );
}

export default App;
