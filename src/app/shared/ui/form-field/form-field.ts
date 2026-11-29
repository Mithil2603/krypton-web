import { Component, input } from '@angular/core';

@Component({
  selector: 'app-form-field',
  templateUrl: './form-field.html',
  styles: ':host { display: block; }'
})
export class FormField {
  readonly label = input.required<string>();
  readonly for = input.required<string>();
}
