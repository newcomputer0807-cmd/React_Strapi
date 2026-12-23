
import Form from 'react-bootstrap/Form';
import type { StudentFormProps } from '../types';

export default function StudentForm({
  form: { name, age, birthday, email, phoneNumber },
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

          <div className="col-md-2">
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

          <div className="col-md-4">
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

          <div className="col-md-6">
            <Form.Group controlId="student-phone" className="mb-3">
              <Form.Label>Phone number (optional)</Form.Label>
              <Form.Control
                type="tel"
                placeholder="+1 202 555 0123"
                aria-describedby="student-phone-help"
                value={phoneNumber ?? ''}
                onChange={e => onChange({ phoneNumber: e.target.value })}
              />
              <Form.Text id="student-phone-help">Include + and the country code for SMS.</Form.Text>
            </Form.Group>
          </div>

        </div>
      </Form>
    </div>
  );
}
