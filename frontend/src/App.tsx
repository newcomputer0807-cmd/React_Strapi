
import { useState, useEffect } from 'react';

import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import Spinner from 'react-bootstrap/Spinner';

import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

import StudentTable from './components/StudentTable';
import StudentForm from './components/StudentForm';
import EmailModal from './components/EmailModal';

import {
  getStudents,
  addStudent,
  updateStudent,
  deleteStudent,
} from './api/studentApi';

import { sendEmail } from './api/emailApi';

import type { Student, StudentInput } from './types/student';

function App() {

  // ==============================
  // STATES
  // ==============================

  const [students, setStudents] = useState<Student[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [name, setName] = useState('');
  const [age, setAge] = useState(0);
  const [birthday, setBirthday] = useState('');
  const [email, setEmail] = useState('');

  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [files, setFiles] = useState<File[]>([]);

  const [showEmailModal, setShowEmailModal] = useState(false);

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // ==============================
  // DERIVED DATA
  // ==============================

  const selectedStudents = students.filter(student =>
    selectedIds.includes(student.documentId)
  );

  // ==============================
  // COMMON FUNCTIONS
  // ==============================

  const refreshStudents = async () => {
    const result = await getStudents();
    setStudents(result.data ?? []);
  };

  const resetStudentForm = () => {
    setName('');
    setAge(0);
    setBirthday('');
    setEmail('');
  };

  const resetEmailForm = () => {
    setSubject('');
    setBody('');
    setFiles([]);
  };

  const getErrorMessage = (err: unknown) =>
    err instanceof Error
      ? err.message
      : 'An unexpected error occurred.';

  // ==============================
  // LOAD STUDENTS
  // ==============================

  useEffect(() => {
    const loadStudents = async () => {
      try {
        await refreshStudents();
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    loadStudents();
  }, []);

  // ==============================
  // SELECT STUDENTS
  // ==============================

  const handleSelection = (
    student: Student,
    checked: boolean
  ) => {
    const newIds = checked
      ? [...selectedIds, student.documentId]
      : selectedIds.filter(id => id !== student.documentId);

    setSelectedIds(newIds);

    if (newIds.length === 1) {
      const selected = students.find(
        s => s.documentId === newIds[0]
      );

      if (selected) {
        setName(selected.name);
        setAge(selected.age);
        setBirthday(selected.birthday.slice(0, 10));
        setEmail(selected.email);
      }
    } else {
      resetStudentForm();
    }
  };

  // ==============================
  // VALIDATE STUDENT
  // ==============================

  const validateStudent = (): StudentInput | null => {
    if (!name.trim()) {
      setError('Please enter student name.');
      return null;
    }

    if (!Number.isInteger(age) || age < 0) {
      setError('Please enter a valid age.');
      return null;
    }

    if (!birthday) {
      setError('Please enter student birthday.');
      return null;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid student email.');
      return null;
    }

    return {
      name: name.trim(),
      age,
      birthday,
      email: email.trim(),
    };
  };

  // ==============================
  // ADD / UPDATE STUDENT
  // ==============================

  const handleSaveStudent = async () => {
    const studentData = validateStudent();

    if (!studentData) return;

    setError('');
    setMessage('');
    setIsSaving(true);

    try {
      if (selectedIds.length === 1) {
        await updateStudent(selectedIds[0], studentData);
        setMessage('Student updated successfully!');
      } else {
        await addStudent(studentData);
        setMessage('Student added successfully!');
      }

      await refreshStudents();

      setSelectedIds([]);
      resetStudentForm();

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  // ==============================
  // DELETE STUDENTS
  // ==============================

  const handleDelete = async () => {
    if (selectedIds.length === 0) {
      setError('Please select at least one student.');
      return;
    }

    if (!window.confirm(
      `Delete ${selectedIds.length} student(s)?`
    )) return;

    setError('');
    setMessage('');
    setIsDeleting(true);

    try {
      for (const id of selectedIds) {
        await deleteStudent(id);
      }

      await refreshStudents();

      setSelectedIds([]);
      resetStudentForm();

      setMessage('Student(s) deleted successfully!');

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  // ==============================
  // OPEN EMAIL MODAL
  // ==============================

  const openEmailModal = () => {
    if (selectedStudents.length === 0) {
      setError('Please select at least one student.');
      return;
    }

    setError('');
    setMessage('');
    setShowEmailModal(true);
  };

  // ==============================
  // SEND EMAIL
  // ==============================

  const handleSendEmail = async () => {

    if (!subject.trim()) {
      setMessage('Please enter email subject.');
      return;
    }

    if (!body.trim()) {
      setMessage('Please enter email message.');
      return;
    }

    const invalidStudents = selectedStudents.filter(
      student =>
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email || '')
    );

    if (invalidStudents.length > 0) {
      setMessage(
        'Invalid email address: ' +
        invalidStudents.map(s => s.name).join(', ')
      );
      return;
    }

    if (!window.confirm(
      `Send email to ${selectedStudents.length} student(s)?`
    )) return;

    setIsSending(true);
    setMessage('');

    let successCount = 0;
    const failedRecipients: string[] = [];

    try {
      // Send individual emails
      for (const student of selectedStudents) {
        try {
          await sendEmail({
            to: student.email,
            subject: subject.trim(),
            body: body.trim(),
            files,
          });

          successCount++;

        } catch (err) {
          failedRecipients.push(student.email);
          console.error(
            `Email failed for ${student.email}:`,
            err
          );
        }
      }

      if (failedRecipients.length === 0) {
        setShowEmailModal(false);
        resetEmailForm();

        setMessage(
          `Successfully sent ${successCount} email(s)!`
        );

      } else {
        setMessage(
          `Sent: ${successCount}. Failed: ${failedRecipients.length}.`
        );
      }

    } finally {
      setIsSending(false);
    }
  };

  // ==============================
  // RENDER
  // ==============================

  return (
    <section id="center">

      <h2 className="pageTitle">
        STUDENTS LIST
      </h2>

      {error && (
        <Alert
          variant="danger"
          dismissible
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      )}

      {message && !showEmailModal && (
        <Alert
          variant="success"
          dismissible
          onClose={() => setMessage('')}
        >
          {message}
        </Alert>
      )}

      {/* STUDENT TABLE */}

      {loading ? (
        <div className="text-center my-5">
          <Spinner animation="border" />
          <p>Loading students...</p>
        </div>
      ) : (
        <StudentTable
          students={students}
          selectedIds={selectedIds}
          onSelectionChange={handleSelection}
        />
      )}

      {/* STUDENT FORM */}

      <StudentForm
        name={name}
        age={age}
        birthday={birthday}
        email={email}
        selectedCount={selectedIds.length}
        setName={setName}
        setAge={setAge}
        setBirthday={setBirthday}
        setEmail={setEmail}
      />

      {/* MAIN BUTTONS */}

      <div className="btnGroupClass">

        <Button
          variant="outline-primary"
          className="btnClass"
          disabled={
            selectedIds.length > 1 ||
            isSaving ||
            isDeleting ||
            loading
          }
          onClick={handleSaveStudent}
        >
          {isSaving
            ? 'Saving...'
            : selectedIds.length === 1
              ? 'Upgrade'
              : 'Add'}
        </Button>

        <Button
          variant="outline-success"
          className="btnClass"
          disabled={selectedIds.length === 0 || loading}
          onClick={openEmailModal}
        >
          Send ({selectedIds.length})
        </Button>

        <Button
          variant="outline-danger"
          className="btnClass"
          disabled={
            selectedIds.length === 0 ||
            isDeleting ||
            loading
          }
          onClick={handleDelete}
        >
          {isDeleting
            ? 'Deleting...'
            : `Delete (${selectedIds.length})`}
        </Button>

      </div>

      {/* EMAIL MODAL */}

      <EmailModal
        show={showEmailModal}
        students={selectedStudents}
        subject={subject}
        body={body}
        files={files}
        message={message}
        isSending={isSending}
        onSubjectChange={setSubject}
        onBodyChange={setBody}
        onFilesChange={setFiles}
        onSend={handleSendEmail}
        onClose={() => setShowEmailModal(false)}
      />

    </section>
  );
}

export default App;
