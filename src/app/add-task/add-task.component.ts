import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { TodoListService } from '../todo-list/todo-list.service';

@Component({
  selector: 'app-add-task',
  templateUrl: './add-task.component.html',
  styleUrl: './add-task.component.css',
  standalone: true,
  imports: [ReactiveFormsModule],
})
export class AddTaskComponent {
  private readonly todoListService = inject(TodoListService);
  private readonly toastr = inject(ToastrService);
  private readonly router = inject(Router);

  taskForm: FormGroup = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100), Validators.minLength(10)],
    }),
    description: new FormControl('', { nonNullable: true }),
  });

  addTask(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      this.showValidationErrorToast();
      return;
    }

    const formValue = this.taskForm.getRawValue();

    this.todoListService.addTask(formValue.title, formValue.description).subscribe({
      next: () => {
        this.taskForm.reset({
          title: '',
          description: '',
        });

        this.toastr.success('Task created successfully.', 'Success');
        this.router.navigate(['/tasks']);
      },
      error: () => {
        this.toastr.error('Could not create task. Try again.', 'Request Error');
      },
    });
  }

  private showValidationErrorToast(): void {
    const titleControl = this.taskForm.get('title');

    if (!titleControl) {
      this.toastr.error('Please review the form and try again.', 'Validation Error');
      return;
    }

    if (titleControl.hasError('required')) {
      this.toastr.error('Task title is required.', 'Validation Error');
      return;
    }

    if (titleControl.hasError('minlength')) {
      this.toastr.error('Task title must be at least 10 characters.', 'Validation Error');
      return;
    }

    if (titleControl.hasError('maxlength')) {
      this.toastr.error('Task title cannot exceed 100 characters.', 'Validation Error');
      return;
    }

    this.toastr.error('Please review the form and try again.', 'Validation Error');
  }
}
