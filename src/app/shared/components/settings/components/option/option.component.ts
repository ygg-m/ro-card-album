import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../../../icon.component';

type OptionType =
  | 'toggle'
  | 'dropdown'
  | 'slider'
  | 'slider-decimal'
  | 'slider-percent';

@Component({
  selector: 'app-option',
  standalone: true,
  imports: [CommonModule, IconComponent, FormsModule],
  templateUrl: './option.component.html',
  styleUrl: './option.component.scss',
})
export class OptionComponent {
  @Input() title!: string;
  @Input() description?: string;
  @Input() type!: OptionType;
  @Input() value: any;
  @Input() options?: { label: string; value: any }[];
  @Input() min?: number;
  @Input() max?: number;
  @Input() step?: number;

  @Output() valueChange = new EventEmitter<any>();

  @ViewChild('sliderInput') sliderInput!: ElementRef;

  isHovered = false;

  readonly THUMB_WIDTH = 16; // Slider Thumb

  handleOptionClick(event: Event) {
    event.stopPropagation();
    let newValue: number;

    const getSliderNewValueInPercentage = () => {
      const currentValue = parseFloat(this.value);
      const increment = this.step ?? 1;
      let newValue = currentValue + increment;

      // If we've exceeded max, loop back to min
      if (newValue > (this.max ?? 1)) {
        newValue = this.min ?? 0;
      }

      // Round to avoid floating point precision issues
      newValue = Math.round(newValue / increment) * increment;

      return newValue;
    };

    const getSliderNewValue = () => {
      const currentValue = parseFloat(this.value);
      const increment = this.step ?? 1;
      let newValue = currentValue + increment;

      // If we've exceeded max, loop back to min
      if (newValue > (this.max ?? 1)) {
        newValue = this.min ?? 0;
      }

      // Round to avoid floating point precision issues
      newValue = Math.round(newValue / increment) * increment;

      return newValue;
    };

    switch (this.type) {
      case 'toggle':
        this.valueChange.emit(!this.value);
        break;

      case 'dropdown':
        if (this.options && this.options.length > 0) {
          const currentIndex = this.options.findIndex(
            (opt) => opt.value === this.value,
          );
          const nextIndex = (currentIndex + 1) % this.options.length;
          this.valueChange.emit(this.options[nextIndex].value);
        }
        break;

      case 'slider':
        newValue = getSliderNewValue();
        this.valueChange.emit(newValue.toString());
        break;

      case 'slider-percent':
        newValue = getSliderNewValue();
        this.valueChange.emit(newValue.toString());
        break;

      case 'slider-decimal':
        newValue = getSliderNewValue();
        this.valueChange.emit(newValue.toFixed(2).toString());
        break;
    }
  }

  onSliderInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const newValue = parseFloat(target.value);
    this.value = newValue; // Update local value
    this.valueChange.emit(newValue); // Emit the new value
  }

  onDropdownInput(event: Event) {
    const target = event.target as HTMLInputElement;
    this.valueChange.emit(target.value);
  }

  onToggleClick(event: Event) {
    event.stopPropagation();
    this.valueChange.emit(!this.value);
  }

  isSliderType(type: string): boolean {
    return ['slider', 'slider-percent', 'slider-decimal'].includes(type);
  }
}
