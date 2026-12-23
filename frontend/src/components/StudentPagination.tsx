import Pagination from 'react-bootstrap/Pagination';
import type { StudentPaginationProps } from '../types';

export default function StudentPagination({
    page,
    pageSize,
    pagination,
    loading,
    onPageChange
}: StudentPaginationProps) {
    const last = pagination.pageCount;
    const disabled = loading || last === 0;
    const start = Math.max(1, Math.min(page - 1, last - 2));
    const pages = Array.from({ length: Math.min(3, last) }, (_, i) => start + i);
    const from = pagination.total ? (page - 1) * pageSize + 1 : 0;
    const to = Math.min(page * pageSize, pagination.total);
    return <div className="paginationContainer">
        <div>
            Showing {from} to {to} of {pagination.total} {pagination.total === 1 ? 'student' : 'students'}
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

            {pages.map(number => (
                <Pagination.Item
                    key={number}
                    active={number === page}
                    aria-current={number === page ? 'page' : undefined}
                    disabled={loading}
                    onClick={() => onPageChange(number)}
                >
                    {number}
                </Pagination.Item>
            ))}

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
