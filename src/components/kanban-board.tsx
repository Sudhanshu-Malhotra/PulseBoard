"use client";

import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Card, CardContent } from './ui/card';
import { io } from 'socket.io-client';
import { toast } from 'sonner';
import { CalendarIcon, UserIcon } from 'lucide-react';

type Status = 'TODO' | 'IN_PROGRESS' | 'DONE';

interface Task {
  id: string;
  title: string;
  description?: string;
  status: Status;
  priority: string;
}

export default function KanbanBoard({ projectId, initialTasks }: { projectId: string; initialTasks: Task[] }) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [isBrowser, setIsBrowser] = useState(false);
  const [socket, setSocket] = useState<any>(null);

  useEffect(() => {
    setIsBrowser(true);
    setTasks(initialTasks);
    
    const newSocket = io({ path: '/api/socket' });
    setSocket(newSocket);
    
    newSocket.emit('join-project', projectId);
    
    newSocket.on('task-updated', (data: Task) => {
      setTasks(prev => {
        const idx = prev.findIndex(t => t.id === data.id);
        if (idx > -1) {
          const newTasks = [...prev];
          newTasks[idx] = data;
          return newTasks;
        } else {
          return [...prev, data];
        }
      });
    });

    return () => {
      newSocket.close();
    };
  }, [projectId, initialTasks]);

  const onDragEnd = async (result: any) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    if (source.droppableId === destination.droppableId) return;

    const destStatus = destination.droppableId as Status;
    const updatedTasks = tasks.map(task => 
      task.id === draggableId ? { ...task, status: destStatus } : task
    );
    setTasks(updatedTasks);

    const updatedTask = updatedTasks.find(t => t.id === draggableId);

    if (socket && updatedTask) {
      socket.emit('task-updated', { ...updatedTask, projectId });
    }

    try {
      const res = await fetch(`/api/tasks/${draggableId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: destStatus })
      });
      if(!res.ok) throw new Error();
    } catch(err) {
      toast.error('Failed to save task status globally');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'border-l-[6px] border-l-red-500';
      case 'HIGH': return 'border-l-[6px] border-l-orange-500';
      case 'MEDIUM': return 'border-l-[6px] border-l-yellow-500';
      case 'LOW': return 'border-l-[6px] border-l-green-500';
      default: return 'border-l-[6px] border-l-gray-500';
    }
  };

  if (!isBrowser) return null;

  const columns: { id: Status; title: string; items: Task[] }[] = [
    { id: 'TODO', title: 'To Do', items: tasks.filter(t => t.status === 'TODO') },
    { id: 'IN_PROGRESS', title: 'In Progress', items: tasks.filter(t => t.status === 'IN_PROGRESS') },
    { id: 'DONE', title: 'Done', items: tasks.filter(t => t.status === 'DONE') }
  ];

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map(col => (
          <div key={col.id} className="bg-muted/30 p-4 rounded-xl flex flex-col items-center">
            <h3 className="font-semibold text-lg mb-4 text-center w-full pb-2 border-b text-foreground/80">{col.title} <span className="text-muted-foreground font-normal text-sm ml-2">({col.items.length})</span></h3>
            <Droppable droppableId={col.id}>
              {(provided) => (
                <div {...provided.droppableProps} ref={provided.innerRef} className="w-full flex-1 space-y-3 min-h-[500px]">
                  {col.items.map((task, index) => (
                    <Draggable key={task.id} draggableId={task.id} index={index}>
                      {(provided, snapshot) => (
                        <Card 
                          ref={provided.innerRef} 
                          {...provided.draggableProps} 
                          {...provided.dragHandleProps}
                          className={`${getPriorityColor(task.priority)} shadow-md mb-2 transition-shadow bg-card hover:bg-muted/20 ${snapshot.isDragging ? 'shadow-2xl scale-105 z-50 ring-2 ring-primary' : ''}`}
                        >
                          <CardContent className="p-4 pt-4">
                            <div className="font-semibold text-base mb-2 leading-tight">{task.title}</div>
                            {task.description && <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{task.description}</p>}
                            <div className="flex items-center gap-2 mt-auto text-xs text-muted-foreground">
                              <span className="flex items-center gap-1 font-medium bg-muted px-2 py-1 rounded"><UserIcon className="w-3 h-3"/> Unassigned</span>
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
}
