import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-brand',
  imports: [RouterLink],
  templateUrl: './brand.html',
  styles: ':host { display: inline-block; }'
})
export class Brand {
  readonly link = input('/');
  readonly size = input<'sm' | 'lg'>('sm');
}
