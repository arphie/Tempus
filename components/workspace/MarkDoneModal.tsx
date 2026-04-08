'use client';

import { useRef, useEffect, useState } from 'react';
import { Task, Project } from '@/components/workspace/types';

interface MarkDoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  projects: Project[];
  onMarkDone: (id: string) => void;
}

export default function MarkDoneModal({
  isOpen,
  onClose,
  tasks,
  projects,
  onMarkDone,
}: MarkDoneModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedId, setSelectedId] = useState('');

  const pendingTasks = tasks.filter((t) => t.status !== 'done');

  useEffect(() => {
    if (isOpen) {
      dialogRef.current?.showModal();
      if (pendingTasks.length > 0 && !selectedId) {
        setSelectedId(pendingTasks[0].id);
      }
    } else {
      dialogRef.current?.close();
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Update selected when pending tasks change
  useEffect(() => {
    if (pendingTasks.length > 0 && !pendingTasks.find((t) => t.id === selectedId)) {
      setSelectedId(pendingTasks[0].id);
    }
  }, [pendingTasks, selectedId]);

  function getProjectName(projectId: string) {
    return projects.find((p) => p.id === projectId)?.name ?? 'Unknown';
  }

  function handleClose() {
    setSelectedId('');
    onClose();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId) return;
    onMarkDone(selectedId);
    setSelectedId('');
    onClose();
  }

  return (
    <dialog ref={dialogRef} className="modal" onClose={handleClose}>
      <div className="modal-box">
        <h3 className="font-bold text-lg mb-4">Mark Task as Done</h3>

        {pendingTasks.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-4xl mb-3">🎉</p>
            <p className="text-lg font-semibold">All done!</p>
            <p className="text-base-content/50 text-sm mt-1">You have no pending tasks.</p>
            <div className="modal-action justify-center mt-4">
              <button className="btn btn-primary" onClick={handleClose}>
                Awesome!
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">Select a task to mark as done</span>
              </label>
              <select
                className="select select-bordered w-full"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                required
              >
                {pendingTasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    [{getProjectName(t.projectId)}] {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-action mt-2">
              <button type="button" className="btn btn-ghost" onClick={handleClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-success" disabled={!selectedId}>
                ✓ Mark Done
              </button>
            </div>
          </form>
        )}
      </div>
      <form method="dialog" className="modal-backdrop" onSubmit={handleClose}>
        <button type="submit">close</button>
      </form>
    </dialog>
  );
}
