
import Form from 'react-bootstrap/Form';
import type { StudentFormProps } from '../types';

export default function StudentForm({
  form: { name, age, birthday, email },
  selectedCount,
  onChange,
}: StudentFormProps) {
  return (
    <div className="studentForm">
      <h3>
        {selectedCount === 1
          ? 'Edit student'
          : selectedCount > 1
            ? 'Multiple students selected'
            : 'Add student'}
      </h3>

      <Form>
        <div className="row">

          <div className="col-md-6">
            <Form.Group controlId="student-name" className="mb-3">
              <Form.Label>Student Name</Form.Label>

              <Form.Control
                type="text"
                placeholder="Enter student name"
                value={name}
                onChange={e => onChange({ name: e.target.value })}
              />
            </Form.Group>
          </div>

          <div className="col-md-6">
            <Form.Group controlId="student-age" className="mb-3">
              <Form.Label>Age</Form.Label>

              <Form.Control
                type="number"
                min="0"
                value={age}
                onChange={e => onChange({ age: Number(e.target.value) })}
              />
            </Form.Group>
          </div>

          <div className="col-md-6">
            <Form.Group controlId="student-birthday" className="mb-3">
              <Form.Label>Birthday</Form.Label>

              <Form.Control
                type="date"
                value={birthday}
                onChange={e => onChange({ birthday: e.target.value })}
              />
            </Form.Group>
          </div>

          <div className="col-md-6">
            <Form.Group controlId="student-email" className="mb-3">
              <Form.Label>Email</Form.Label>

              <Form.Control
                type="email"
                placeholder="Enter student email"
                value={email}
                onChange={e => onChange({ email: e.target.value })}
              />
            </Form.Group>
          </div>

        </div>
      </Form>
    </div>
  );
}
