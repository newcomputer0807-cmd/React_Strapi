import { useState } from 'react';
import Spinner from 'react-bootstrap/Spinner';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import StudentTable from './components/StudentTable';
import StudentForm from './components/StudentForm';
import EmailModal from './components/EmailModal';
import StudentControls from './components/StudentControls';
import StudentPagination from './components/StudentPagination';
import StudentActions from './components/StudentActions';
import StatusAlerts from './components/StatusAlerts';
import { sendEmail } from './api/emailApi';
import { useStudentManager } from './hooks/useStudentManager';
import { useAuth } from './context/AuthContext';

function StudentDashboard() {
  const m = useStudentManager();
  const { hasRole } = useAuth();

  const canSave = hasRole('Administrator', 'Editor');
  const canEmail = hasRole('Administrator', 'Editor');
  const canDelete = hasRole('Administrator');
  const [showEmail, setShowEmail] = useState(false);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isSending, setIsSending] = useState(false);

  const openEmail = () => {
    if (!m.selectedStudents.length)
      return m.setError('Please select at least one student.');
    m.setError(''); m.setMessage(''); setShowEmail(true);
  };

  const handleSend = async () => {
    if (!subject.trim())
      return m.setMessage('Please enter email subject.');

    if (!body.trim())
      return m.setMessage('Please enter email message.');

    const invalid = m.selectedStudents.filter((s: any) => !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(s.email || ''));

    if (invalid.length)
      return m.setMessage(`Invalid email address: ${invalid.map((s: any) => s.name).join(', ')}`);
    if (!window.confirm(`Send email to ${m.selectedStudents.length} student(s)?`))
      return;

    setIsSending(true); m.setMessage('');
    let sent = 0; const failed: string[] = [];

    try {
      for (const student of m.selectedStudents) {
        try {
          await sendEmail({
            to: student.email,
            subject: subject.trim(),
            body: body.trim(), files
          });
          sent++;
        }
        catch (e) {
          console.error(`Email failed for ${student.email}:`, e);
          failed.push(student.email);
        }
      }

      if (!failed.length) {
        setShowEmail(false);
        setSubject('');
        setBody('');
        setFiles([]);
        m.setMessage(`Successfully sent ${sent} email(s)!`);
      } else m.setMessage(`Sent: ${sent}. Failed: ${failed.length}.`);
    } finally { setIsSending(false); }
  };

  return <section id="center">
    <h2 className="pageTitle">STUDENTS LIST</h2>
    <StatusAlerts
      error={m.error}
      message={m.message}
      showMessage={!showEmail}
      onClearError={() => m.setError('')}
      onClearMessage={() => m.setMessage('')}
    />

    {m.loading ?
      <div className="text-center my-5">
        <Spinner animation="border" />
        <p>Loading students...</p>
      </div> :
      <StudentTable
        students={m.students}
        selectedIds={m.selectedIds}
        onSelectionChange={m.handleSelection}
      />
    }

    <StudentControls
      searchTerm={m.searchTerm}
      sortBy={m.sortBy}
      sortOrder={m.sortOrder}
      pageSize={m.pageSize}
      onSearch={v => { m.setSearchTerm(v); m.setCurrentPage(1); }}
      onSortBy={v => { m.setSortBy(v); m.setCurrentPage(1); }}
      onSortOrder={v => { m.setSortOrder(v); m.setCurrentPage(1); }}
      onPageSize={v => { m.setPageSize(v); m.setCurrentPage(1); }}
    />

    <StudentPagination
      page={m.currentPage}
      pageSize={m.pageSize}
      pagination={m.pagination}
      loading={m.loading}
      onPageChange={m.setCurrentPage}
    />

    {canSave && (
      <StudentForm
        name={m.form.name}
        age={m.form.age}
        birthday={m.form.birthday}
        email={m.form.email}
        selectedCount={m.selectedIds.length}
        setName={v =>
          m.setForm(old => ({ ...old, name: v }))
        }
        setAge={v =>
          m.setForm(old => ({ ...old, age: v }))
        }
        setBirthday={v =>
          m.setForm(old => ({ ...old, birthday: v }))
        }
        setEmail={v =>
          m.setForm(old => ({ ...old, email: v }))
        }
      />
    )}

    {(canSave || canEmail || canDelete) && (
      <StudentActions
        selectedCount={m.selectedIds.length}
        loading={m.loading}
        isSaving={m.isSaving}
        isDeleting={m.isDeleting}
        canSave={canSave}
        canEmail={canEmail}
        canDelete={canDelete}
        onSave={m.saveStudent}
        onEmail={openEmail}
        onDelete={m.removeSelected}
      />
    )}

    <EmailModal
      show={showEmail}
      students={m.selectedStudents}
      subject={subject}
      body={body}
      files={files}
      message={showEmail ? m.message : ''}
      isSending={isSending}
      onSubjectChange={setSubject}
      onBodyChange={setBody}
      onFilesChange={setFiles}
      onSend={handleSend}
      onClose={() => setShowEmail(false)}
    />

  </section>;
}
export { StudentDashboard };
