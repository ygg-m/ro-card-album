import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DropdownService {
  private openedSource = new Subject<string>();
  opened$ = this.openedSource.asObservable();
  notifyOpen(id: string) {
    this.openedSource.next(id);
  }
}
