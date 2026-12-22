import Pagination from 'react-bootstrap/Pagination';
import type { StudentPaginationProps } from '../types/student';

export default function StudentPagination({
    page,
    pageSize,
    pagination,
    loading,
    onPageChange
}: StudentPaginationProps) {
    const last = pagination.pageCount, disabled = loading || last === 0;
    const from = pagination.total ? (page - 1) * pageSize + 1 : 0;
    const to = Math.min(page * pageSize, pagination.total);
    return <div className="paginationContainer">
        <div>
            Showing {from} to {to} of {pagination.total} students
        </div>

        <Pagination className="mt-3">
            <Pagination.First
                disabled={disabled || page <= 1}
                onClick={() => onPageChange(1)}
            />

            <Pagination.Prev
                disabled={disabled || page <= 1}
                onClick={() => onPageChange(page - 1)}
            />

            <Pagination.Item
                active>{page}
            </Pagination.Item>

            <Pagination.Next
                disabled={disabled || page >= last}
                onClick={() => onPageChange(page + 1)}
            />

            <Pagination.Last
                disabled={disabled || page >= last}
                onClick={() => onPageChange(last)}
            />

        </Pagination>
    </div>;
}
