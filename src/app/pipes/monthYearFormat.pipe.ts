import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'monthYearFormat',
  standalone: true,
})
export class MonthYearFormatPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';

    return new Date(value)
      .toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      })
      .replace(',', '/');
  }
}
