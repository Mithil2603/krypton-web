import { Component, input } from '@angular/core';
import { SessionStatus } from '../../../core/models/session.models';

@Component({
  selector: 'app-status-pill',
  templateUrl: './status-pill.html',
  styles: ':host { display: inline-block; }'
})
export class StatusPill {
  readonly status = input.required<SessionStatus>();
}
