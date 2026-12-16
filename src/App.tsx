import { useState, useEffect } from 'react'
import Table from 'react-bootstrap/Table';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import './App.css'
import 'bootstrap/dist/css/bootstrap.min.css';
import { addStudent, getStudents, updateStudent, deleteStudent } from './services/studentApi';

interface Student {
  documentId: string;
  name: string;
  age: number;
  birthday: string;
}

function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [name, setName] = useState('');
  const [age, setAge] = useState(0);
  const [birthday, setBirthday] = useState('');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadStudents() {
      try {
        const result = await getStudents();
        setStudents(result.data);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('An unexpected error occurred');
        }
      } finally {
        setLoading(false);
      }
    }
    loadStudents();
  }, [])

  const onAdd = async () => {
    try {
      if (!name.trim()) {
        alert('Please enter student name.');
        return;
      }
      if (!Number.isInteger(Number(age)) || Number(age) < 0) {
        alert('Please enter valid age.');
        return;
      }
      if (!birthday) {
        alert('Please enter student birthday.');
        return;
      }

      await addStudent({
        name: name.trim(),
        age: Number(age),
        birthday: birthday,
      });

      const result = await getStudents();
      setStudents(result.data);

      setName('');
      setAge(0);
      setBirthday('');

      alert('Student added successfully!');

    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred');
      }
    }
  };

  const onUpdate = async () => {
    try {
      if (selectedStudentIds.length !== 1) {
        alert('Please select a student.');
        return;
      }

      if (!name.trim()) {
        alert('Please enter student name.');
        return;
      }

      if (!Number.isInteger(Number(age)) || Number(age) < 0) {
        alert('Please enter valid age.');
        return;
      }

      if (!birthday) {
        alert('Please enter student birthday.');
        return;
      }

      const selectedStudentId = selectedStudentIds[0];
      await updateStudent(selectedStudentId, {
        name: name.trim(),
        age: Number(age),
        birthday: birthday,
      });

      const result = await getStudents();
      setStudents(result.data);

      setSelectedStudentIds([]);
      setName('');
      setAge(0);
      setBirthday('');

      alert('Student updated successfully!');

    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
        alert(err.message);
      } else {
        setError('An unexpected error occurred');
      }
    }
  };

  const onDelete = async () => {
    try {
      if (selectedStudentIds.length === 0) {
        alert('please select student');
        return;
      }

      const confirmDelete = window.confirm(
        `Are you sure you want to delete ${selectedStudentIds.length} student(s)?`
      );

      if (!confirmDelete) {
        return;
      }

      for (const id of selectedStudentIds) {
        await deleteStudent(id);
      }

      const result = await getStudents();
      setStudents(result.data);

      setSelectedStudentIds([]);
      setName('');
      setAge(0);
      setBirthday('');
      alert('Student deleted successfully!');
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
        alert(err.message);
      } else {
        setError('An unexpected error occurred');
      }
    }
  };

  return (
    <>
      <section id="center">
        <h2 style={{marginTop: '50px',
          marginBottom: '10px',
          textAlign: 'center',
          fontSize: '28px',
          fontWeight: 'bold',
          color: '#000'}}>
            STUDENTS LIST
        </h2>
        <Table
          striped
          bordered
          hover
          size="lg"
          responsive="lg"
          className="tableClass"
        >
          <thead>
            <tr>
              <th>Select</th>
              <th>Name</th>
              <th>Age</th>
              <th>Birthday</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) =>
              <tr
                key={student.documentId}
                className={
                  selectedStudentIds.includes(student.documentId)
                    ? 'table-primary'
                    : ''
                }
              >
                <td>
                  <input
                    type='checkbox'
                    checked={selectedStudentIds.includes(student.documentId)}
                    onChange={(e) => {
                      let newSelectedIds: string[];

                      if (e.target.checked) {
                        newSelectedIds = [
                          ...selectedStudentIds,
                          student.documentId
                        ];
                      } else {
                        newSelectedIds = selectedStudentIds.filter(
                          id => id !== student.documentId
                        );
                      }

                      setSelectedStudentIds(newSelectedIds);

                      if (newSelectedIds.length === 1) {
                        const selectedStudent = students.find(
                          s => s.documentId === newSelectedIds[0]
                        );

                        if (selectedStudent) {
                          setName(selectedStudent.name);
                          setAge(selectedStudent.age);
                          setBirthday(selectedStudent.birthday.slice(0, 10));
                        }
                      } else {
                        setName('');
                        setAge(0);
                        setBirthday('');
                      }

                    }}
                  />
                </td>
                <td>{student.name}</td>
                <td>{student.age}</td>
                <td>{student.birthday.slice(0, 10)}</td>
              </tr>
            )
            }
          </tbody>
        </Table>

        <div className="studentForm">
          <h3>
            {selectedStudentIds.length === 1
              ? 'Upgrade Student Information'
              : selectedStudentIds.length > 1
                ? 'Multiple Students Selected'
                : 'Add New Student'}
          </h3>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Student Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter student name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </Form.Group>
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Age</Form.Label>
                  <Form.Control
                    type="number"
                    placeholder="Enter student age"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Birthday</Form.Label>
                  <Form.Control
                    type="date"
                    value={birthday}
                    onChange={(e) => setBirthday(e.target.value)}
                  />
                </Form.Group>
              </div>
            </div>
          </Form>
        </div>

        <div className='btnGroupClass'>
          <Button
            variant="outline-primary"
            className='btnClass'
            disabled={selectedStudentIds.length > 1}
            onClick={selectedStudentIds.length === 1 ? onUpdate : onAdd}
          >
            {selectedStudentIds.length > 1 ? "Select one to upgrade"
              : selectedStudentIds.length === 1
                ? "Upgrade"
                : "Add"}
          </Button>
          <Button
            variant="outline-danger"
            className='btnClass'
            onClick={onDelete}>
            Delete ({selectedStudentIds.length})
          </Button>
        </div>
      </section>
    </>
  )
}

export default App