import Spinner from 'react-bootstrap/Spinner';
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

export default function StudentDashboard() {
  const manager = useStudentManager();
  const { hasRole } = useAuth();

  const canSave = hasRole('Administrator', 'Editor');
  const canEmail = hasRole('Administrator', 'Editor');
  const canDelete = hasRole('Administrator');
  const { openEmail, modalProps } = useEmailComposer({
    students: manager.selectedStudents,
    setMessage: manager.setMessage,
    setError: manager.setError,
  });

  return <main className="dashboard">
    <header className="directory-title">
      <h1>Student directory</h1>
      <div className="directory-summary" role="status">
        <span>{manager.loading ? 'Loading…' : `${manager.pagination.total} ${manager.pagination.total === 1 ? 'record' : 'records'}`}</span>
        <span>{manager.selectedIds.length} selected</span>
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

    {(canSave || canEmail || canDelete) && (
      <StudentActions
        selectedCount={manager.selectedIds.length}
        loading={manager.loading}
        isSaving={manager.isSaving}
        isDeleting={manager.isDeleting}
        canSave={canSave}
        canEmail={canEmail}
        canDelete={canDelete}
        onSave={manager.saveStudent}
        onEmail={openEmail}
        onDelete={manager.removeSelected}
      />
    )}

    <EmailModal {...modalProps} message={modalProps.show ? manager.message : ''} />

  </main>;
}
