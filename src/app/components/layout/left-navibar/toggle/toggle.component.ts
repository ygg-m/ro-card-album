import { SettingsService } from '@/services/settings.service';
import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-toggle',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toggle.component.html',
  styleUrls: ['./toggle.component.scss'],
})
export class ToggleComponent implements OnInit, OnDestroy {
  @Input() value: string;
  private settingsService = inject(SettingsService);

  visibility$: Observable<boolean>;
  private subscription: Subscription;

  ngOnInit() {
    this.visibility$ = this.settingsService.visibility$.pipe(
      map((visibility) => visibility[this.value]),
    );
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  toggle() {
    this.settingsService.toggle(this.value);
  }
}
