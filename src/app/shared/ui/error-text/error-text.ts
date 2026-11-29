import { Component, input } from '@angular/core';

@Component({
  selector: 'app-error-text',
  templateUrl: './error-text.html',
  styles: ':host { display: block; }'
})
export class ErrorText {
  readonly message = input<string | null>(null);
}
