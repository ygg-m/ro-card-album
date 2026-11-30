import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Pipe({
  name: 'cardDescriptionParser',
  standalone: true,
})
export class CardDescriptionParserPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}

  transform(value: string): string {
    if (!value) {
      return value;
    }

    // Split the input string into lines
    const lines = value.split('\n');

    // Initialize an empty list to hold the HTML parts
    const htmlParts: string[] = [];

    // Define the regex patterns
    const colorPattern = /\^([0-9A-Fa-f]{6})/g;
    const ignoreColorPattern = /\^000000/g;
    const hrPattern = /^-{2,}$/;
    const jpHrPattern = /^―{2,}$/;

    // Iterate over each line
    lines.forEach((line) => {
      // Replace color codes with <span> tags
      let match;
      while ((match = colorPattern.exec(line)) !== null) {
        const color = match[1];
        if (color.toLowerCase() == 'ffffff') {
          line = line.replace(match[0], `<span style="color: transparent;">`);
        } else {
          line = line.replace(match[0], `<span style="color: #${color};">`);
        }
        // Check if there's a ^000000 following and replace with closing tag
        const endSpanIndex = line.indexOf(`^000000`, match.index);
        if (endSpanIndex !== -1) {
          line = line.replace(`^000000`, `</span>`);
        }
      }

      // If there's any unclosed span at the end, close it
      if (line.includes('<span')) {
        line += '</span>';
      }

      // Replace groups of '-' with <hr> tags
      if (hrPattern.test(line)) {
        htmlParts.push(
          '<hr style="border-top: 1px solid rgb(0, 0, 0, 0.25); border-bottom: none;" />',
        );
      } else if (jpHrPattern.test(line)) {
        htmlParts.push(
          '<hr style="border-top: 1px solid rgb(0, 0, 0, 0.25); border-bottom: none;" />',
        );
      } else {
        htmlParts.push(`<p>${line}</p>`);
      }
    });

    // Join the HTML parts into a single string
    const htmlString = htmlParts.join('\n');

    // Use the sanitizer to bypass security and return a safe HTML string
    return htmlString;
  }
}
