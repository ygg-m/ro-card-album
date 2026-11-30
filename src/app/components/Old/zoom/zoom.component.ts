import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-zoom',
  standalone: true,
  imports: [],
  templateUrl: './zoom.component.html',
})
export class ZoomComponent {
  @Input() iconId: string = '';
}
