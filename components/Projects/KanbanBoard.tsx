'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
    DndContext,
    DragEndEvent,
    DragOverEvent,
    DragStartEvent,
    DragOverlay,
    PointerSensor,
    useSensor,
    useSensors,
    closestCorners,
    useDroppable,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task, createTask, updateTask } from '@/lib/data/task';
import TaskCard from './TaskCard';
import toast from 'react-hot-toast';

const COLUMNS: { id: Task['status']; label: string; color: string }[] = [
    { id: 'todo',        label: 'Todo',        color: 'badge-neutral'  },
    { id: 'in_progress', label: 'In Progress', color: 'badge-info'     },
    { id: 'in_review',   label: 'In Review',   color: 'badge-warning'  },
    { id: 'done',        label: 'Done',        color: 'badge-success'  },
];

interface DroppableColumnProps {
    col: typeof COLUMNS[number];
    tasks: Task[];
    addingTo: Task['status'] | null;
    newTaskName: string;
    saving: boolean;
    inputRef: React.RefObject<HTMLInputElement | null>;
    onOpenAdd: (status: Task['status']) => void;
    onTaskClick: (task: Task) => void;
    onNameChange: (name: string) => void;
    onAddTask: (status: Task['status']) => void;
    onCancelAdd: () => void;
}

function DroppableColumn({ col, tasks, addingTo, newTaskName, saving, inputRef, onOpenAdd, onTaskClick, onNameChange, onAddTask, onCancelAdd }: DroppableColumnProps) {
    const { setNodeRef, isOver } = useDroppable({ id: col.id });

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                    <span className={`badge ${col.color} badge-sm`}>{col.label}</span>
                    <span className="text-xs text-base-content/50 font-mono">{tasks.length}</span>
                </div>
                <button className="btn btn-xs btn-ghost" onClick={() => onOpenAdd(col.id)}>+ Add</button>
            </div>

            <SortableContext id={col.id} items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                <div
                    ref={setNodeRef}
                    className={`flex flex-col gap-2 min-h-24 rounded-xl p-2 transition-colors ${isOver ? 'bg-base-300/70 ring-2 ring-base-content/20' : 'bg-base-200/50'}`}
                >
                    {tasks.map(task => (
                        <TaskCard key={task.id} task={task} onClick={onTaskClick} />
                    ))}

                    {tasks.length === 0 && addingTo !== col.id && (
                        <p className="text-xs text-center text-base-content/30 py-4">No tasks</p>
                    )}

                    {addingTo === col.id && (
                        <div className="card bg-base-100 shadow-sm p-2">
                            <input
                                ref={inputRef}
                                className="input input-sm input-bordered w-full mb-2"
                                placeholder="Task name..."
                                value={newTaskName}
                                onChange={e => onNameChange(e.target.value)}
                                onKeyDown={e => {
                                    if (e.key === 'Enter') onAddTask(col.id);
                                    if (e.key === 'Escape') onCancelAdd();
                                }}
                            />
                            <div className="flex gap-1">
                                <button
                                    className="btn btn-xs btn-primary flex-1"
                                    disabled={saving || !newTaskName.trim()}
                                    onClick={() => onAddTask(col.id)}
                                >
                                    {saving ? <span className="loading loading-spinner loading-xs" /> : 'Add'}
                                </button>
                                <button className="btn btn-xs btn-ghost" onClick={onCancelAdd}>Cancel</button>
                            </div>
                        </div>
                    )}
                </div>
            </SortableContext>
        </div>
    );
}

interface Props {
    projectId: string;
    initialTasks: Task[];
    collaborators: any[];
    onTaskClick: (task: Task) => void;
    onTaskCreated: (task: Task) => void;
}

const KanbanBoard: React.FC<Props> = ({ projectId, initialTasks, onTaskClick, onTaskCreated }) => {
    const [tasks, setTasks] = useState<Task[]>(initialTasks);
    const [activeTask, setActiveTask] = useState<Task | null>(null);
    const [addingTo, setAddingTo] = useState<Task['status'] | null>(null);
    const [newTaskName, setNewTaskName] = useState('');
    const [saving, setSaving] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    // Track the status before drag starts so handleDragEnd can detect a real change
    const dragStartStatusRef = useRef<Task['status'] | null>(null);

    // Sync when parent updates tasks (e.g. status saved from TaskDrawer)
    useEffect(() => {
        setTasks(initialTasks);
    }, [initialTasks]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
    );

    const tasksByStatus = (status: Task['status']) => tasks.filter(t => t.status === status);

    const handleDragStart = ({ active }: DragStartEvent) => {
        const task = tasks.find(t => t.id === active.id);
        setActiveTask(task ?? null);
        dragStartStatusRef.current = task?.status ?? null;
    };

    const handleDragOver = ({ active, over }: DragOverEvent) => {
        if (!over || active.id === over.id) return;

        // Resolve the target column — over.id can be either a column id or a task id
        const overIsColumn = COLUMNS.some(c => c.id === over.id);
        let newStatus: Task['status'] | undefined;

        if (overIsColumn) {
            newStatus = over.id as Task['status'];
        } else {
            const overTask = tasks.find(t => t.id === over.id);
            if (overTask) newStatus = overTask.status;
        }

        if (!newStatus) return;

        setTasks(prev => prev.map(t => t.id === active.id ? { ...t, status: newStatus! } : t));
    };

    const handleDragEnd = async ({ active }: DragEndEvent) => {
        setActiveTask(null);
        const originalStatus = dragStartStatusRef.current;
        dragStartStatusRef.current = null;

        // task.status was already updated optimistically in handleDragOver
        const task = tasks.find(t => t.id === active.id);
        if (!task || task.status === originalStatus) return;

        try {
            await updateTask(task.id, { status: task.status });
        } catch {
            toast.error('Failed to update task status.');
            setTasks(initialTasks);
        }
    };

    const openAddTask = (status: Task['status']) => {
        setAddingTo(status);
        setNewTaskName('');
        setTimeout(() => inputRef.current?.focus(), 50);
    };

    const handleAddTask = async (status: Task['status']) => {
        if (!newTaskName.trim()) return;
        setSaving(true);
        try {
            const created = await createTask({ project_id: projectId, task_name: newTaskName.trim(), status });
            setTasks(prev => [...prev, created]);
            onTaskCreated(created);
            setAddingTo(null);
            setNewTaskName('');
        } catch {
            toast.error('Failed to create task.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <DndContext
            id="kanban-board"
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
        >
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
                {COLUMNS.map(col => (
                    <DroppableColumn
                        key={col.id}
                        col={col}
                        tasks={tasksByStatus(col.id)}
                        addingTo={addingTo}
                        newTaskName={newTaskName}
                        saving={saving}
                        inputRef={inputRef}
                        onOpenAdd={openAddTask}
                        onTaskClick={onTaskClick}
                        onNameChange={setNewTaskName}
                        onAddTask={handleAddTask}
                        onCancelAdd={() => setAddingTo(null)}
                    />
                ))}
            </div>

            <DragOverlay>
                {activeTask && (
                    <div className="rotate-2 opacity-90">
                        <TaskCard task={activeTask} onClick={() => {}} />
                    </div>
                )}
            </DragOverlay>
        </DndContext>
    );
};

export default KanbanBoard;
