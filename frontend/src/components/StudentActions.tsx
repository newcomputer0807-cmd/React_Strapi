import Button from 'react-bootstrap/Button';
import type { StudentActionsProps } from '../types/student';

export default function StudentActions(p: StudentActionsProps) {
    return (
        <div className="btnGroupClass">
            {p.canSave && (
                <Button
                    variant="outline-primary"
                    className="btnClass"
                    disabled={
                        p.selectedCount > 1 ||
                        p.isSaving ||
                        p.isDeleting ||
                        p.loading
                    }
                    onClick={p.onSave}
                >
                    {p.isSaving
                        ? 'Saving...'
                        : p.selectedCount === 1
                            ? 'Upgrade'
                            : 'Add'}
                </Button>
            )}

            {p.canEmail && (
                <Button
                    variant="outline-success"
                    className="btnClass"
                    disabled={!p.selectedCount || p.loading}
                    onClick={p.onEmail}
                >
                    Send ({p.selectedCount})
                </Button>
            )}

            {p.canDelete && (
                <Button
                    variant="outline-danger"
                    className="btnClass"
                    disabled={
                        !p.selectedCount ||
                        p.isDeleting ||
                        p.loading
                    }
                    onClick={p.onDelete}
                >
                    {p.isDeleting
                        ? 'Deleting...'
                        : `Delete (${p.selectedCount})`}
                </Button>
            )}
        </div>
    );
}