import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  Subject,
  debounceTime,
  distinctUntilChanged,
  finalize,
  tap,
} from 'rxjs';
import { User } from '../models/user.model';
import { UsersApiService } from '../services/users-api.service';

@Injectable({ providedIn: 'root' })
export class UsersFacade {
  private readonly usersApi = inject(UsersApiService);
  private readonly searchInput$ = new Subject<string>();

  private readonly usersState = signal<User[]>([]);
  private readonly queryState = signal('');
  private readonly loadingState = signal(false);
  private readonly errorState = signal<string | null>(null);

  readonly users = this.usersState.asReadonly();
  readonly query = this.queryState.asReadonly();
  readonly isLoading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();

  readonly filteredUsers = computed(() => {
    const query = this.queryState().trim().toLowerCase();

    if (!query) {
      return this.usersState();
    }

    return this.usersState().filter((user) =>
      user.username.toLowerCase().includes(query),
    );
  });

  constructor() {
    this.searchInput$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap((query) => this.queryState.set(query)),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  loadUsers(): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.usersApi
      .getUsers()
      .pipe(finalize(() => this.loadingState.set(false)))
      .subscribe({
        next: (users) => this.usersState.set(users),
        error: (error: Error) => {
          this.usersState.set([]);
          this.errorState.set(error.message);
        },
      });
  }

  updateUsernameFilter(query: string): void {
    this.searchInput$.next(query);
  }
}
