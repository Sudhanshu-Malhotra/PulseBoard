"use client";

import { useEffect, useState } from 'react';
import KanbanBoard from '@/components/kanban-board';
import { Button } from '@/components/ui/button';
import { Plus, Wand2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { use } from 'react';

export default function ProjectDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const { id } = unwrappedParams;
  
  const [project, setProject] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [formTask, setFormTask] = useState({ title: '', description: '', priority: 'MEDIUM', status: 'TODO' });
  const [nlpInput, setNlpInput] = useState('');

  const fetchProjectDetails = async () => {
    try {
      const [projRes, tasksRes] = await Promise.all([
        fetch(`/api/projects/${id}`),
        fetch(`/api/tasks?projectId=${id}`)
      ]);
      if (projRes.ok && tasksRes.ok) {
        const projData = await projRes.json();
        const tasksData = await tasksRes.json();
        setProject(projData.project);
        setTasks(tasksData.tasks);
      }
    } catch(e) {} finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formTask, projectId: id })
      });
      if(res.ok) {
        toast.success("Task created");
        setDialogOpen(false);
        setFormTask({ title: '', description: '', priority: 'MEDIUM', status: 'TODO' });
        setNlpInput('');
        fetchProjectDetails();
      }
    } catch(e) {
      toast.error("Failed to create task");
    }
  };

  const handleSmartParse = async () => {
    try {
      const res = await fetch('/api/tasks/smart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: nlpInput, projectId: id })
      });
      if(res.ok) {
        toast.success("Task parsed and created smartly!");
        setNlpInput('');
        setDialogOpen(false);
        fetchProjectDetails();
      } else {
        toast.error("Failed to parse prompt natively");
      }
    } catch(e) {
      toast.error("Error occurred");
    }
  };

  if (loading) return <div>Loading project...</div>;
  if (!project) return <div>Project not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-card p-6 rounded-lg shadow-sm border space-y-0 pb-6 border-t-8 border-t-primary">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
          <p className="text-muted-foreground mt-1">{project.description}</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="lg"><Plus className="mr-2 h-4 w-4" /> New Task</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create Task</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2 pb-4 border-b">
                <Label htmlFor="nlp" className="flex items-center gap-2"><Wand2 className="w-4 h-4 text-purple-500" /> Smart Task Creator</Label>
                <div className="flex gap-2">
                  <Input id="nlp" placeholder='e.g. "Create homepage redesign task due Friday high priority"' value={nlpInput} onChange={e => setNlpInput(e.target.value)} />
                  <Button variant="secondary" onClick={handleSmartParse} disabled={!nlpInput}>Generate</Button>
                </div>
              </div>
            </div>
            <form onSubmit={handleCreateTask} className="space-y-4 pt-2">
              <div className="text-sm font-medium text-muted-foreground mb-4">Or create manually:</div>
              <div className="space-y-2">
                <Label htmlFor="title">Task Title</Label>
                <Input id="title" value={formTask.title} onChange={e => setFormTask({...formTask, title: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="desc">Description</Label>
                <Input id="desc" value={formTask.description} onChange={e => setFormTask({...formTask, description: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={formTask.priority} onValueChange={v => setFormTask({...formTask, priority: v})}>
                  <SelectTrigger><SelectValue placeholder="Priority" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                    <SelectItem value="URGENT">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full">Save Task</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      
      <KanbanBoard projectId={id} initialTasks={tasks} />
    </div>
  );
}
