import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TodoListComponent } from './todo-list/todo-list.component';

const routes: Routes = [
  { path: '', redirectTo: 'tasks', pathMatch: 'full' },
  { path: 'tasks', component: TodoListComponent, data: { completedOnly: false } },
  { path: 'completed', component: TodoListComponent, data: { completedOnly: true } },
  {
    path: 'add-task',
    loadComponent: () => import('./add-task/add-task.component').then((m) => m.AddTaskComponent),
  },
  { path: '**', redirectTo: 'tasks' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
