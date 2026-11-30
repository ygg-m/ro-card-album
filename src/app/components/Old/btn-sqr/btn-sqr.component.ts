import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-btn-sqr',
  standalone: true,
  imports: [],
  templateUrl: './btn-sqr.component.html',
})
export class BtnSqrComponent {
  @Input() iconId: string = '';
}
