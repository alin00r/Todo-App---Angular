import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Task } from './task.interface';

@Injectable({
  providedIn: 'root',
})
export class TodoListService {
  private readonly apiUrl = 'http://localhost:3000/tasks';

  constructor(private readonly http: HttpClient) {}

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(this.apiUrl);
  }

  addTask(title: string, description: string): Observable<Task> {
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle) {
      throw new Error('Task title is required.');
    }

    return this.http.post<Task>(this.apiUrl, {
      title: trimmedTitle,
      description: trimmedDescription || 'No description',
      done: false,
      date: new Date().toISOString(),
    });
  }

  deleteTask(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  completeTask(id: string, done: boolean): Observable<Task> {
    return this.http.patch<Task>(`${this.apiUrl}/${id}`, { done });
  }

  filterTasks(searchTerm: string): Observable<Task[]> {
    const query = searchTerm.trim().toLowerCase();

    if (!query) {
      return this.getTasks();
    }

    return this.getTasks().pipe(
      map((tasks) =>
        tasks.filter((task) => {
          const title = task.title.toLowerCase();
          const description = task.description.toLowerCase();
          return title.includes(query) || description.includes(query);
        }),
      ),
    );
  }
}
