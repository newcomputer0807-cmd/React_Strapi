import { useState } from 'react';
import Spinner from 'react-bootstrap/Spinner';
import SmsModal from './components/SmsModal';
import StudentTable from './components/StudentTable';
import StudentForm from './components/StudentForm';
import EmailModal from './components/EmailModal';
import StudentControls from './components/StudentControls';
import StudentPagination from './components/StudentPagination';
import StudentActions from './components/StudentActions';
import StatusAlerts from './components/StatusAlerts';
import { useEmailComposer } from './hooks/useEmailComposer';
import { useStudentManager } from './hooks/useStudentManager';
import { useAuth } from './context/useAuth';
import { downloadStudentCsv } from './utils/studentCsv';

export default function StudentDashboard() {
  const manager = useStudentManager();
  const { hasRole } = useAuth();

  const canSave = hasRole('Administrator', 'Editor');
  const canEmail = hasRole('Administrator', 'Editor');
  const canSms = hasRole('Administrator', 'Editor');
  const [showSms, setShowSms] = useState(false);
  const canDelete = hasRole('Administrator');
  const canExport = hasRole('Administrator', 'Editor');
  const { openEmail, modalProps } = useEmailComposer({
    students: manager.selectedStudents,
    setMessage: manager.setMessage,
    setError: manager.setError,
  });

  return <main className="dashboard">
    <header className="directory-title">
      <h1>Student directory</h1>
      <div className="directory-summary">
        <span>{manager.loading ? 'Loading…' : `${manager.pagination.total} ${manager.pagination.total === 1 ? 'record' : 'records'}`}</span>
        <span role="status">{manager.selectedIds.length} selected</span>
        {manager.selectedIds.length > 0 && (
          <button
            type="button"
            className="btn btn-link btn-sm p-0"
            disabled={manager.isSaving || manager.isDeleting}
            onClick={manager.clearSelection}
          >
            Clear selection
          </button>
        )}
        {canExport && (
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            disabled={!manager.selectedIds.length || manager.isSaving || manager.isDeleting}
            onClick={() => downloadStudentCsv(manager.selectedStudents)}
          >
            Export selected CSV
          </button>
        )}
      </div>
    </header>
    <StatusAlerts
      error={manager.error}
      message={manager.message}
      showMessage={!modalProps.show}
      onClearError={() => manager.setError('')}
      onClearMessage={() => manager.setMessage('')}
    />

    <div className="directory panel">
    <StudentControls
      searchTerm={manager.searchTerm}
      sortBy={manager.sortBy}
      sortOrder={manager.sortOrder}
      pageSize={manager.pageSize}
      onSearch={v => { manager.setSearchTerm(v); manager.setCurrentPage(1); }}
      onSortBy={v => { manager.setSortBy(v); manager.setCurrentPage(1); }}
      onSortOrder={v => { manager.setSortOrder(v); manager.setCurrentPage(1); }}
      onPageSize={v => { manager.setPageSize(v); manager.setCurrentPage(1); }}
    />

    {manager.loading ?
      <div className="text-center my-5">
        <Spinner animation="border" />
        <p>Loading students...</p>
      </div> :
      <StudentTable
        students={manager.students}
        selectedIds={manager.selectedIds}
        onSelectionChange={manager.handleSelection}
      />
    }

    <StudentPagination
      page={manager.currentPage}
      pageSize={manager.pageSize}
      pagination={manager.pagination}
      loading={manager.loading}
      onPageChange={manager.setCurrentPage}
    />

    </div>

    {canSave && (
      <StudentForm
        form={manager.form}
        selectedCount={manager.selectedIds.length}
        onChange={manager.updateForm}
      />
    )}

    {(canSave || canEmail || canSms || canDelete) && (
      <StudentActions
        selectedCount={manager.selectedIds.length}
        loading={manager.loading}
        isSaving={manager.isSaving}
        isDeleting={manager.isDeleting}
        canSave={canSave}
        canEmail={canEmail}
        canSms={canSms}
        canDelete={canDelete}
        onSave={manager.saveStudent}
        onEmail={openEmail}
        onSms={() => {
          manager.setError('');
          manager.setMessage('');
          setShowSms(true);
        }}
        onDelete={manager.removeSelected}
      />
    )}

    <EmailModal {...modalProps} message={modalProps.show ? manager.message : ''} />
    {canSms && showSms && (
      <SmsModal
        students={manager.selectedStudents}
        onClose={() => setShowSms(false)}
        onSuccess={manager.setMessage}
      />
    )}

  </main>;
}
