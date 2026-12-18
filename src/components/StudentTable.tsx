
import Table from 'react-bootstrap/Table';
import Form from 'react-bootstrap/Form';

import type { Student } from '../types/student';

interface Props {
  students: Student[];
  selectedIds: string[];
  onSelectionChange: (student: Student, checked: boolean) => void;
}

export default function StudentTable({
  students,
  selectedIds,
  onSelectionChange,
}: Props) {
  return (
    <Table
      striped
      bordered
      hover
      responsive
      className="tableClass"
    >
      <thead>
        <tr>
          <th>Select</th>
          <th>Name</th>
          <th>Age</th>
          <th>Birthday</th>
          <th>Email</th>
        </tr>
      </thead>

      <tbody>
        {students.map(student => (
          <tr
            key={student.documentId}
            className={
              selectedIds.includes(student.documentId)
                ? 'table-primary'
                : ''
            }
          >
            <td>
              <Form.Check
                type="checkbox"
                checked={selectedIds.includes(student.documentId)}
                onChange={e =>
                  onSelectionChange(student, e.target.checked)
                }
              />
            </td>

            <td>{student.name}</td>
            <td>{student.age}</td>
            <td>{student.birthday.slice(0, 10)}</td>
            <td>{student.email}</td>
          </tr>
        ))}

        {students.length === 0 && (
          <tr>
            <td colSpan={5} className="text-center">
              No students found.
            </td>
          </tr>
        )}
      </tbody>
    </Table>
  );
}
