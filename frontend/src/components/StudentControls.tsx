import Form from 'react-bootstrap/Form';
import type { StudentSortField, SortOrder, StudentControlsProps } from '../types';

export default function StudentControls(p: StudentControlsProps) {
    return <div className="studentControls">
        <Form.Group controlId="search-students">
            <Form.Label>Search students</Form.Label>
            <Form.Control
                type="search"
                placeholder="Search by name, email or phone"
                value={p.searchTerm}
                onChange={e => p.onSearch(e.target.value)} />
        </Form.Group>

        <Form.Group controlId="sort-by">
            <Form.Label>Sort by</Form.Label>
            <Form.Select
                value={p.sortBy}
                onChange={e => p.onSortBy(e.target.value as StudentSortField)}
            >
                {['name', 'age', 'birthday', 'email'].map(v => <option key={v} value={v}>{v[0].toUpperCase() + v.slice(1)}</option>)}
                <option value="phoneNumber">Phone number</option>
            </Form.Select>
        </Form.Group>

        <Form.Group controlId="order">
            <Form.Label>Order</Form.Label>
            <Form.Select
                value={p.sortOrder}
                onChange={e => p.onSortOrder(e.target.value as SortOrder)}
            >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
            </Form.Select>
        </Form.Group>
        <Form.Group controlId="rows-per-page">
            <Form.Label>Rows per page</Form.Label>
            <Form.Select
                value={p.pageSize}
                onChange={e => p.onPageSize(Number(e.target.value))}
            >
                {[5, 10, 20, 50].map(n => <option key={n} value={n}>{n}</option>)}
            </Form.Select>
        </Form.Group>
    </div>;
}
