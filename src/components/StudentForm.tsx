
import Form from 'react-bootstrap/Form';

interface Props {
  name: string;
  age: number;
  birthday: string;
  email: string;

  selectedCount: number;

  setName: (value: string) => void;
  setAge: (value: number) => void;
  setBirthday: (value: string) => void;
  setEmail: (value: string) => void;
}

export default function StudentForm({
  name,
  age,
  birthday,
  email,
  selectedCount,
  setName,
  setAge,
  setBirthday,
  setEmail,
}: Props) {
  return (
    <div className="studentForm">
      <h3>
        {selectedCount === 1
          ? 'Upgrade Student Information'
          : selectedCount > 1
            ? 'Multiple Students Selected'
            : 'Add New Student'}
      </h3>

      <Form>
        <div className="row">

          <div className="col-md-6">
            <Form.Group className="mb-3">
              <Form.Label>Student Name</Form.Label>

              <Form.Control
                type="text"
                placeholder="Enter student name"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </Form.Group>
          </div>

          <div className="col-md-6">
            <Form.Group className="mb-3">
              <Form.Label>Age</Form.Label>

              <Form.Control
                type="number"
                min="0"
                value={age}
                onChange={e => setAge(Number(e.target.value))}
              />
            </Form.Group>
          </div>

          <div className="col-md-6">
            <Form.Group className="mb-3">
              <Form.Label>Birthday</Form.Label>

              <Form.Control
                type="date"
                value={birthday}
                onChange={e => setBirthday(e.target.value)}
              />
            </Form.Group>
          </div>

          <div className="col-md-6">
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>

              <Form.Control
                type="email"
                placeholder="Enter student email"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </Form.Group>
          </div>

        </div>
      </Form>
    </div>
  );
}
