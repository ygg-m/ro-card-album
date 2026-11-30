import { SettingsService } from '@/services/settings.service';
import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-toggle-custom-card-design',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toggle-custom-card-design.component.html',
  styleUrls: ['./toggle-custom-card-design.component.scss'],
})
export class ToggleCustomCardDesignComponent implements OnInit, OnDestroy {
  private settingsService = inject(SettingsService);

  customCardDesign$: Observable<boolean>;
  private subscription: Subscription;

  ngOnInit() {
    this.customCardDesign$ = this.settingsService.visibility$.pipe(
      map((visibility) => visibility['customCardDesign']),
    );
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  toggleCustomCardDesign() {
    this.settingsService.toggleVisibility('customCardDesign');
  }
}
