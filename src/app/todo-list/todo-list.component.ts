import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormControl } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { Task } from './task.interface';
import { TodoListService } from './todo-list.service';

@Component({
  selector: 'app-todo-list',
  templateUrl: './todo-list.component.html',
  styleUrl: './todo-list.component.css',
  standalone: false,
})
export class TodoListComponent implements OnInit {
  private readonly todoListService = inject(TodoListService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly toastr = inject(ToastrService);

  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  searchControl = new FormControl('', { nonNullable: true });

  completedOnly = false;
  searchTerm = '';

  constructor() {}

  ngOnInit(): void {
    this.completedOnly = Boolean(this.route.snapshot.data['completedOnly']);
    this.loadTasks();

    this.searchControl.valueChanges
      .pipe(debounceTime(1000), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.applySearch(value);
      });
  }

  get completedCount(): number {
    return this.tasks.filter((task) => task.done).length;
  }

  get completionRate(): number {
    if (this.tasks.length === 0) {
      return 0;
    }

    return this.completedCount / this.tasks.length;
  }

  deleteTask(taskId: string): void {
    this.todoListService.deleteTask(taskId).subscribe({
      next: () => {
        this.applySearch(this.searchTerm);
        this.toastr.success('Task deleted successfully.', 'Deleted');
      },
      error: () => {
        this.toastr.error('Could not delete task. Try again.', 'Request Error');
      },
    });
  }

  completeTask(taskId: string, done: boolean): void {
    this.todoListService.completeTask(taskId, done).subscribe({
      next: () => {
        this.applySearch(this.searchTerm);
      },
      error: () => {
        this.toastr.error('Could not update task state.', 'Request Error');
      },
    });
  }

  private applySearch(value: string): void {
    this.searchTerm = value;
    this.todoListService.getTasks().subscribe({
      next: (tasks) => {
        const scopedTasks = this.getScopedTasks(tasks);
        this.tasks = scopedTasks;
        const query = this.searchTerm.trim().toLowerCase();

        if (!query) {
          this.filteredTasks = scopedTasks;
          return;
        }

        this.filteredTasks = scopedTasks.filter((task) => {
          const title = task.title.toLowerCase();
          const description = task.description.toLowerCase();
          return title.includes(query) || description.includes(query);
        });
      },
      error: () => {
        this.toastr.error('Could not load tasks from API.', 'Request Error');
      },
    });
  }

  private loadTasks(): void {
    this.todoListService.getTasks().subscribe({
      next: (tasks) => {
        const scopedTasks = this.getScopedTasks(tasks);
        this.tasks = scopedTasks;
        this.filteredTasks = scopedTasks;
      },
      error: () => {
        this.toastr.error('Could not load tasks from API.', 'Request Error');
      },
    });
  }

  private getScopedTasks(tasks: Task[]): Task[] {
    if (this.completedOnly) {
      return tasks.filter((task) => task.done);
    }

    return tasks.filter((task) => !task.done);
  }
}
