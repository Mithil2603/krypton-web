import { Component } from '@angular/core';

@Component({
  selector: 'app-muted-text',
  template: `<p class="muted"><ng-content /></p>`,
  styles: ':host { display: block; }'
})
export class MutedText {}
