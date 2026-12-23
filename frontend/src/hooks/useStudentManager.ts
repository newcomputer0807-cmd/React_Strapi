import { useCallback, useEffect, useMemo, useState } from 'react';
import { type StudentSortField, type SortOrder, type PaginationMeta } from '../types/student';
import type { Student, StudentInput } from '../types/student';
import { addStudent, deleteStudent, getStudents, updateStudent } from '../api/studentApi'

const emptyPage: PaginationMeta = {
    page: 1,
    pageSize: 10,
    pageCount: 0,
    total: 0
};
const errorText = (e: unknown) =>
    e instanceof Error ? e.message : 'An unexpected error occurred.';

export function useStudentManager() {
    const [students, setStudents] = useState<Student[]>([]);
    const [selectedMap, setSelectedMap] = useState<Map<string, Student>>(new Map());
    const [form, setForm] = useState<StudentInput>({ name: '', age: 0, birthday: '', email: '' });
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState<StudentSortField>('name');
    const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);
    const [pagination, setPagination] = useState<PaginationMeta>(emptyPage);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    const selectedIds = useMemo(() =>
        [...selectedMap.keys()], [selectedMap]);
    const selectedStudents = useMemo(() => [...selectedMap.values()], [selectedMap]);
    const reload = useCallback(() =>
        setReloadKey(k => k + 1), []);
    const resetForm = () =>
        setForm({ name: '', age: 0, birthday: '', email: '' });
    const clearSelection = () => {
        setSelectedMap(new Map()); resetForm();
    };

    useEffect(() => {
        const controller = new AbortController();
        const timer = window.setTimeout(async () => {
            setLoading(true);
            setError('');
            try {
                const result = await getStudents({
                    search: searchTerm,
                    sortBy,
                    sortOrder,
                    page: currentPage,
                    pageSize
                },
                    controller.signal);

                if (controller.signal.aborted)
                    return;
                setStudents(result.data ?? []);
                setPagination(result.meta.pagination);
                const last = result.meta.pagination.pageCount;

                if (last > 0 && currentPage > last)
                    setCurrentPage(last);
            } catch (e) {
                if (!(e instanceof Error && e.name === 'AbortError'))
                    setError(errorText(e));
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }, 300);
        return () => { window.clearTimeout(timer); controller.abort(); };
    }, [searchTerm, sortBy, sortOrder, currentPage, pageSize, reloadKey]);

    const handleSelection = (student: Student, checked: boolean) => {
        const next = new Map(selectedMap);
        if (checked) next.set(student.documentId, student);
        else next.delete(student.documentId);
        setSelectedMap(next);
        if (next.size === 1) {
            const selected = next.values().next().value;
            if (selected)
                setForm({
                    name: selected.name,
                    age: selected.age,
                    birthday: selected.birthday.slice(0, 10),
                    email: selected.email
                });
        } else resetForm();
    };

    const saveStudent = async () => {
        if (!form.name.trim())
            return setError('Please enter student name.');
        if (!Number.isInteger(form.age) || form.age < 0)
            return setError('Please enter a valid age.');
        if (!form.birthday)
            return setError('Please enter student birthday.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
            return setError('Please enter a valid student email.');
        setError('');
        setMessage('');
        setIsSaving(true);

        try {
            const data = {
                ...form,
                name: form.name.trim(),
                email: form.email.trim()
            };

            if (selectedIds.length === 1) {
                await updateStudent(selectedIds[0], data);
                setMessage('Student updated successfully!');
            }
            else {
                await addStudent(data);
                setMessage('Student added successfully!');
            }
            clearSelection();
            setCurrentPage(1);
            reload();
        } catch (e) { setError(errorText(e)); }
        finally { setIsSaving(false); }
    };

    const removeSelected = async () => {
        if (!selectedIds.length)
            return setError('Please select at least one student.');
        if (!window.confirm(`Delete ${selectedIds.length} student(s)?`))
            return;
        setError('');
        setMessage('');
        setIsDeleting(true);

        try {
            for (const id of selectedIds)
                await deleteStudent(id);
            clearSelection();
            setMessage('Student(s) deleted successfully!');
            reload();
        } catch (e) { setError(errorText(e)); }
        finally { setIsDeleting(false); }
    };

    return {
        students, selectedIds, selectedStudents, form, setForm,
        searchTerm, setSearchTerm, sortBy, setSortBy, sortOrder, setSortOrder,
        currentPage, setCurrentPage, pageSize, setPageSize, pagination,
        loading, isSaving, isDeleting, error, setError, message, setMessage,
        handleSelection, saveStudent, removeSelected,
    };
}
