import { Component, input } from '@angular/core';

export type FormFieldIcon = 'email' | 'password' | 'user';

@Component({
  selector: 'app-form-field',
  templateUrl: './form-field.html',
  styles: ':host { display: block; }'
})
export class FormField {
  readonly label = input.required<string>();
  readonly for = input.required<string>();
  readonly icon = input<FormFieldIcon>();
}
