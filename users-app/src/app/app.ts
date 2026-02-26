import { Component, OnInit, inject } from '@angular/core';
import { UsersFacade } from '@challenge/users-lib';

@Component({
  imports: [],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private readonly usersFacade = inject(UsersFacade);

  readonly filteredUsers = this.usersFacade.filteredUsers;
  readonly isLoading = this.usersFacade.isLoading;
  readonly error = this.usersFacade.error;

  ngOnInit(): void {
    this.usersFacade.loadUsers();
  }

  onUsernameFilterChange(event: Event): void {
    const query = (event.target as HTMLInputElement | null)?.value ?? '';
    this.usersFacade.updateUsernameFilter(query);
  }
}
