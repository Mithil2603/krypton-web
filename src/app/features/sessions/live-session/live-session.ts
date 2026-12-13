import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { SessionService } from '../../../core/services/session.service';
import { WorkoutService } from '../../../core/services/workout.service';
import { ExerciseService } from '../../../core/services/exercise.service';
import {
  CompleteSessionResponse,
  SessionDetailResponse,
  SessionLogResponse,
} from '../../../core/models/session.models';
import { WorkoutDetail } from '../../../core/models/workout.models';
import { ExerciseDetail } from '../../../core/models/exercise.models';
import { extractErrorMessage } from '../../../core/utils/error.util';
import {
  Card,
  Button,
  StatusPill,
  FormField,
  ErrorText,
  MutedText,
  ExerciseDemoPlayer,
} from '../../../shared/ui';

interface GuidedPhase {
  type: 'work' | 'rest';
  exerciseId: number;
  exerciseName: string;
  setNumber: number;
  totalSets: number;
  reps: number | null;
  seconds: number;
}

const FALLBACK_WORK_SECONDS = 30;
const RING_RADIUS = 54;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

@Component({
  selector: 'app-live-session',
  imports: [
    ReactiveFormsModule,
    DatePipe,
    Card,
    Button,
    StatusPill,
    FormField,
    ErrorText,
    MutedText,
    ExerciseDemoPlayer,
  ],
  templateUrl: './live-session.html',
  styleUrl: './live-session.css',
})
export class LiveSession implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly sessionService = inject(SessionService);
  private readonly workoutService = inject(WorkoutService);
  private readonly exerciseService = inject(ExerciseService);
  private readonly destroyRef = inject(DestroyRef);

  private sessionId = 0;
  private readonly demoCache = new Map<number, ExerciseDetail>();

  readonly session = signal<SessionDetailResponse | null>(null);
  readonly workout = signal<WorkoutDetail | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly actionError = signal<string | null>(null);

  readonly currentExerciseDemo = signal<ExerciseDetail | null>(null);
  readonly loadingDemo = signal(false);

  readonly logging = signal(false);
  readonly swapping = signal(false);
  readonly finishing = signal(false);

  readonly isInProgress = computed(() => this.session()?.status === 'InProgress');

  // --- Guided (auto-advancing, follow-along) session player ---------------

  readonly mode = signal<'guided' | 'manual'>('guided');
  readonly guidedStarted = signal(false);
  readonly guidedCompleted = signal(false);
  readonly completionSummary = signal<CompleteSessionResponse | null>(null);

  private readonly phasesSignal = signal<GuidedPhase[]>([]);
  readonly phaseIndex = signal(0);
  readonly phaseSecondsRemaining = signal(0);
  readonly playing = signal(false);

  readonly currentPhase = computed(() => this.phasesSignal()[this.phaseIndex()] ?? null);
  readonly nextPhase = computed(() => this.phasesSignal()[this.phaseIndex() + 1] ?? null);
  readonly totalWorkoutSeconds = computed(() =>
    this.phasesSignal().reduce((sum, p) => sum + p.seconds, 0),
  );
  readonly elapsedSeconds = computed(() => {
    const phases = this.phasesSignal();
    const idx = this.phaseIndex();
    let sum = 0;
    for (let i = 0; i < idx && i < phases.length; i++) {
      sum += phases[i].seconds;
    }
    const current = phases[idx];
    if (current) {
      sum += current.seconds - this.phaseSecondsRemaining();
    }
    return sum;
  });
  readonly overallProgress = computed(() => {
    const total = this.totalWorkoutSeconds();
    return total === 0 ? 0 : Math.min(1, this.elapsedSeconds() / total);
  });
  readonly phaseProgress = computed(() => {
    const phase = this.currentPhase();
    if (!phase || phase.seconds === 0) {
      return 0;
    }
    return 1 - this.phaseSecondsRemaining() / phase.seconds;
  });

  readonly ringCircumference = RING_CIRCUMFERENCE;
  readonly ringOffset = computed(() => RING_CIRCUMFERENCE * (1 - this.phaseProgress()));

  private tickHandle: number | null = null;
  private phaseEndsAt = 0;
  private lastBeepSecond = -1;
  private lastDemoExerciseId: number | null = null;
  private audioContext: AudioContext | null = null;

  readonly logForm = this.fb.group({
    exerciseId: [0, [Validators.required, Validators.min(1)]],
    setNumber: [1, [Validators.required, Validators.min(1)]],
    reps: [null as number | null],
    weightKg: [null as number | null],
    durationSeconds: [null as number | null],
  });

  readonly swapForm = this.fb.group({
    originalExerciseId: [0, [Validators.required, Validators.min(1)]],
    newExerciseId: [0, [Validators.required, Validators.min(1)]],
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.stopTicking();
      this.audioContext?.close().catch(() => {});
    });
  }

  ngOnInit(): void {
    this.sessionId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadSession();
  }

  formatTime(totalSeconds: number): string {
    const s = Math.max(0, Math.round(totalSeconds));
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  switchMode(mode: 'guided' | 'manual'): void {
    if (mode === this.mode()) {
      return;
    }
    if (mode === 'manual') {
      this.playing.set(false);
      this.stopTicking();
    }
    this.mode.set(mode);
  }

  // --- Guided player control -------------------------------------------

  startGuidedSession(): void {
    const workout = this.workout();
    const session = this.session();
    if (!workout || !session || workout.exercises.length === 0) {
      return;
    }

    const phases = this.buildPhases(workout);
    this.phasesSignal.set(phases);
    this.phaseIndex.set(this.computeResumeIndex(phases, session.setLogs));
    this.guidedStarted.set(true);
    this.guidedCompleted.set(false);
    this.completionSummary.set(null);
    this.playPhase();
  }

  toggleGuidedPause(): void {
    if (!this.guidedStarted() || this.guidedCompleted()) {
      return;
    }
    if (this.playing()) {
      this.playing.set(false);
      return;
    }
    this.phaseEndsAt = Date.now() + this.phaseSecondsRemaining() * 1000;
    this.playing.set(true);
    this.ensureTicking();
  }

  skipPhase(): void {
    if (!this.guidedStarted() || this.guidedCompleted() || !this.currentPhase()) {
      return;
    }
    this.onPhaseComplete();
  }

  endGuidedSession(): void {
    this.playing.set(false);
    this.stopTicking();
    this.abandonSession();
  }

  goToDashboard(): void {
    this.router.navigate(['/app/dashboard']);
  }

  private buildPhases(workout: WorkoutDetail): GuidedPhase[] {
    const phases: GuidedPhase[] = [];
    const exercises = [...workout.exercises].sort((a, b) => a.orderIndex - b.orderIndex);

    for (const exercise of exercises) {
      const workSeconds = exercise.durationSeconds ?? FALLBACK_WORK_SECONDS;

      for (let set = 1; set <= exercise.sets; set++) {
        phases.push({
          type: 'work',
          exerciseId: exercise.exerciseId,
          exerciseName: exercise.exerciseName,
          setNumber: set,
          totalSets: exercise.sets,
          reps: exercise.reps,
          seconds: workSeconds,
        });
        phases.push({
          type: 'rest',
          exerciseId: exercise.exerciseId,
          exerciseName: exercise.exerciseName,
          setNumber: set,
          totalSets: exercise.sets,
          reps: exercise.reps,
          seconds: exercise.restSeconds,
        });
      }
    }

    return phases;
  }

  // Resuming a session already in progress (e.g. after a refresh) skips
  // straight to the first not-yet-logged set instead of replaying from zero.
  private computeResumeIndex(phases: GuidedPhase[], setLogs: SessionLogResponse[]): number {
    const loggedCounts = new Map<number, number>();
    for (const log of setLogs) {
      loggedCounts.set(log.exerciseId, (loggedCounts.get(log.exerciseId) ?? 0) + 1);
    }

    let i = 0;
    while (i < phases.length) {
      const { exerciseId, totalSets } = phases[i];
      const blockLength = totalSets * 2;
      const logged = Math.min(loggedCounts.get(exerciseId) ?? 0, totalSets);
      const skip = logged * 2;

      if (skip < blockLength) {
        return i + skip;
      }

      i += blockLength;
    }

    return i;
  }

  private playPhase(): void {
    const phase = this.currentPhase();
    if (!phase) {
      this.finishGuided();
      return;
    }

    this.loadDemoForPhaseIfNeeded(phase);
    this.phaseSecondsRemaining.set(phase.seconds);
    this.phaseEndsAt = Date.now() + phase.seconds * 1000;
    this.lastBeepSecond = -1;
    this.playing.set(true);
    this.beep(phase.type === 'work' ? 880 : 330, 150);
    this.ensureTicking();
  }

  private onPhaseComplete(): void {
    const phase = this.currentPhase();
    if (phase?.type === 'work') {
      this.logSetForPhase(phase);
    }

    this.phaseIndex.update((i) => i + 1);

    if (this.phaseIndex() >= this.phasesSignal().length) {
      this.playing.set(false);
      this.stopTicking();
      this.finishGuided();
    } else {
      this.playPhase();
    }
  }

  private ensureTicking(): void {
    if (this.tickHandle !== null) {
      return;
    }
    this.tickHandle = window.setInterval(() => this.tick(), 200);
  }

  private stopTicking(): void {
    if (this.tickHandle !== null) {
      window.clearInterval(this.tickHandle);
      this.tickHandle = null;
    }
  }

  private tick(): void {
    if (!this.playing()) {
      return;
    }

    const remainMs = this.phaseEndsAt - Date.now();
    const remainSec = Math.max(0, Math.ceil(remainMs / 1000));

    if (remainSec !== this.phaseSecondsRemaining()) {
      this.phaseSecondsRemaining.set(remainSec);
      if (remainSec > 0 && remainSec <= 3 && remainSec !== this.lastBeepSecond) {
        this.lastBeepSecond = remainSec;
        this.beep(440, 110);
      }
    }

    if (remainMs <= 0) {
      this.onPhaseComplete();
    }
  }

  private logSetForPhase(phase: GuidedPhase): void {
    this.sessionService
      .logSet(this.sessionId, {
        exerciseId: phase.exerciseId,
        setNumber: phase.setNumber,
        reps: phase.reps,
        weightKg: null,
        durationSeconds: phase.seconds,
      })
      .subscribe({
        // The guided timer keeps running even if a background log call fails;
        // the final summary refresh will surface anything genuinely missing.
        error: () => {},
      });
  }

  private loadDemoForPhaseIfNeeded(phase: GuidedPhase): void {
    if (this.lastDemoExerciseId === phase.exerciseId) {
      return;
    }
    this.lastDemoExerciseId = phase.exerciseId;
    this.loadDemoFor(phase.exerciseId);
  }

  private finishGuided(): void {
    this.sessionService.completeSession(this.sessionId).subscribe({
      next: (summary) => {
        this.completionSummary.set(summary);
        this.guidedCompleted.set(true);
        this.loadSession(false);
      },
      error: (err: HttpErrorResponse) => {
        this.actionError.set(extractErrorMessage(err));
      },
    });
  }

  private beep(frequency: number, durationMs: number): void {
    try {
      this.audioContext ??= new AudioContext();
      const ctx = this.audioContext;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.frequency.value = frequency;
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);
      oscillator.start();
      oscillator.stop(ctx.currentTime + durationMs / 1000 + 0.02);
    } catch {
      // Audio cues are a nice-to-have, never block the guided timer on them.
    }
  }

  // --- Manual logging (unchanged) ----------------------------------------

  exerciseName(exerciseId: number): string {
    return (
      this.workout()?.exercises.find((e) => e.exerciseId === exerciseId)?.exerciseName ??
      `Exercise #${exerciseId}`
    );
  }

  onExerciseChange(exerciseId: string): void {
    const id = Number(exerciseId);
    const loggedCount = this.session()?.setLogs.filter((s) => s.exerciseId === id).length ?? 0;
    this.logForm.patchValue({ exerciseId: id, setNumber: loggedCount + 1 });
    this.loadDemoFor(id);
  }

  private loadDemoFor(exerciseId: number): void {
    if (!exerciseId) {
      this.currentExerciseDemo.set(null);
      return;
    }

    const cached = this.demoCache.get(exerciseId);
    if (cached) {
      this.currentExerciseDemo.set(cached);
      return;
    }

    this.loadingDemo.set(true);
    this.exerciseService.getExerciseById(exerciseId).subscribe({
      next: (detail) => {
        this.demoCache.set(exerciseId, detail);
        this.currentExerciseDemo.set(detail);
        this.loadingDemo.set(false);
      },
      // The live set logger must keep working even if the demo fetch fails.
      error: () => this.loadingDemo.set(false),
    });
  }

  submitLogSet(): void {
    if (this.logForm.invalid || this.logging()) {
      return;
    }

    this.logging.set(true);
    this.actionError.set(null);

    const value = this.logForm.getRawValue();

    this.sessionService
      .logSet(this.sessionId, {
        exerciseId: value.exerciseId!,
        setNumber: value.setNumber!,
        reps: value.reps,
        weightKg: value.weightKg,
        durationSeconds: value.durationSeconds,
      })
      .subscribe({
        next: () => {
          this.logging.set(false);
          this.loadSession(false);
        },
        error: (err: HttpErrorResponse) => {
          this.actionError.set(extractErrorMessage(err));
          this.logging.set(false);
        },
      });
  }

  submitSwap(): void {
    if (this.swapForm.invalid || this.swapping()) {
      return;
    }

    this.swapping.set(true);
    this.actionError.set(null);

    const value = this.swapForm.getRawValue();

    this.sessionService
      .swapExercise(this.sessionId, {
        originalExerciseId: value.originalExerciseId!,
        newExerciseId: value.newExerciseId!,
      })
      .subscribe({
        next: () => {
          this.swapping.set(false);
          this.swapForm.reset({ originalExerciseId: 0, newExerciseId: 0 });
        },
        error: (err: HttpErrorResponse) => {
          this.actionError.set(extractErrorMessage(err));
          this.swapping.set(false);
        },
      });
  }

  completeSession(): void {
    this.finish(() => this.sessionService.completeSession(this.sessionId));
  }

  abandonSession(): void {
    this.finish(() => this.sessionService.abandonSession(this.sessionId));
  }

  private finish(action: () => ReturnType<SessionService['completeSession']>): void {
    if (this.finishing()) {
      return;
    }

    this.finishing.set(true);
    this.actionError.set(null);

    action().subscribe({
      next: () => this.loadSession(false),
      error: (err: HttpErrorResponse) => {
        this.actionError.set(extractErrorMessage(err));
        this.finishing.set(false);
      },
    });
  }

  private loadSession(showSpinner = true): void {
    if (showSpinner) {
      this.loading.set(true);
    }

    this.sessionService.getSessionById(this.sessionId).subscribe({
      next: (session) => {
        this.session.set(session);
        this.finishing.set(false);

        if (!this.workout()) {
          this.workoutService.getWorkoutById(session.workoutId).subscribe({
            next: (workout) => {
              this.workout.set(workout);
              this.loading.set(false);

              if (workout.exercises.length > 0) {
                this.loadDemoFor(workout.exercises[0].exerciseId);
              }
            },
            error: (err: HttpErrorResponse) => {
              this.errorMessage.set(extractErrorMessage(err));
              this.loading.set(false);
            },
          });
        } else {
          this.loading.set(false);
        }
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(extractErrorMessage(err));
        this.loading.set(false);
        this.finishing.set(false);
      },
    });
  }
}
