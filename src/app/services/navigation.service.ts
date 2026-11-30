import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NavigationService {
  private lastPageSubject = new BehaviorSubject<string>('/album');
  lastPage$: Observable<string> = this.lastPageSubject.asObservable();

  setLastPage(url: string) {
    this.lastPageSubject.next(url);
  }

  getLastPage(): Observable<string> {
    return this.lastPage$;
  }
}
