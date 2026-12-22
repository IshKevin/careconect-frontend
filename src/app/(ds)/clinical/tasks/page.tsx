'use client';

import { useState } from 'react';
import { ClipboardList, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, errorText } from '@/components/dashboard/common';
import TaskForm from '@/components/clinical/TaskForm';
import TaskList from '@/components/clinical/TaskList';
import { useTasks } from '@/hooks/useClinical';

// CL15/CL18: tasks given to me, earliest due first. Nurses work mainly from here: a task about a
// patient gives them access to that patient's case and record.

export default function TasksPage() {
  const [status, setStatus] = useState<'open' | 'all'>('open');
  const [adding, setAdding] = useState(false);
  const { data, isLoading, error } = useTasks(status);
  const overdue = (data ?? []).filter((t) => t.overdue).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        description="Follow-ups given to you. Tasks about a patient are created from the patient’s case."
        actions={!adding ? <Button size="sm" onClick={() => setAdding(true)}><Plus className="size-4" /> New task</Button> : null}
      />
      {adding ? <TaskForm onDone={() => setAdding(false)} /> : null}
      {overdue ? <Notice tone="warning">{overdue} task{overdue === 1 ? ' is' : 's are'} overdue.</Notice> : null}
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      <Section
        title={status === 'open' ? 'Open tasks' : 'All my tasks'}
        action={
          <div className="flex gap-2">
            <Button size="sm" variant={status === 'open' ? 'default' : 'outline'} onClick={() => setStatus('open')}>Open</Button>
            <Button size="sm" variant={status === 'all' ? 'default' : 'outline'} onClick={() => setStatus('all')}>All</Button>
          </div>
        }
      >
        {isLoading ? <Loading rows={3} /> : !data?.length ? <Empty icon={ClipboardList}>No tasks.</Empty> : <TaskList tasks={data} />}
      </Section>
    </div>
  );
}
