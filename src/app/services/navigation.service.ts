import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class NavigationService {
  private lastPage: string = '/album';

  setLastPage(url: string) {
    this.lastPage = url;
  }

  getLastPage(): string {
    return this.lastPage;
  }
}
