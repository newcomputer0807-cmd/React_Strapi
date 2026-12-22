import Form from 'react-bootstrap/Form';
import type { StudentSortField, SortOrder, StudentControlsProps } from '../types/student';

export default function StudentControls(p: StudentControlsProps) {
    return <div className="studentControls">
        <Form.Group>
            <Form.Label>Search Students</Form.Label>
            <Form.Control
                type="search"
                placeholder="Search by name or email..."
                value={p.searchTerm}
                onChange={e => p.onSearch(e.target.value)} />
        </Form.Group>

        <Form.Group>
            <Form.Label>Sort By</Form.Label>
            <Form.Select
                value={p.sortBy}
                onChange={e => p.onSortBy(e.target.value as StudentSortField)}
            >
                {['name', 'age', 'birthday', 'email'].map(v => <option key={v} value={v}>{v[0].toUpperCase() + v.slice(1)}</option>)}
            </Form.Select>
        </Form.Group>

        <Form.Group>
            <Form.Label>Order</Form.Label>
            <Form.Select
                value={p.sortOrder}
                onChange={e => p.onSortOrder(e.target.value as SortOrder)}
            >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
            </Form.Select>
        </Form.Group>
        <Form.Group>
            <Form.Label>Rows Per Page</Form.Label>
            <Form.Select
                value={p.pageSize}
                onChange={e => p.onPageSize(Number(e.target.value))}
            >
                {[5, 10, 20, 50].map(n => <option key={n} value={n}>{n}</option>)}
            </Form.Select>
        </Form.Group>
    </div>;
}
