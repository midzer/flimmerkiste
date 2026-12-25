import { Pipe, PipeTransform } from '@angular/core';

import { slugify } from './slugify';

@Pipe({
    name: 'blank2dash',
    standalone: true
})
export class Blank2dashPipe implements PipeTransform {

  transform(value: string): string {
    return slugify(value);
  }

}
