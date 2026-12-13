import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild
} from '@angular/core';
import { ExerciseDemo as ExerciseDemoModel } from '../../../core/models/exercise.models';

export type ExerciseDemoPlayTrigger = 'visible' | 'hover';

@Component({
  selector: 'app-exercise-demo',
  templateUrl: './exercise-demo.html',
  styleUrl: './exercise-demo.css',
  host: {
    '(mouseenter)': 'onMouseEnter()',
    '(mouseleave)': 'onMouseLeave()'
  }
})
export class ExerciseDemoPlayer {
  private readonly hostElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly destroyRef = inject(DestroyRef);

  readonly demo = input<ExerciseDemoModel | null>(null);
  readonly loading = input(false);
  readonly exerciseName = input('Exercise');
  readonly playTrigger = input<ExerciseDemoPlayTrigger>('visible');

  private readonly videoRef = viewChild<ElementRef<HTMLVideoElement>>('videoEl');

  protected readonly hasError = signal(false);
  private readonly isVisible = signal(false);
  private readonly isHovered = signal(false);
  private readonly documentHidden = signal(document.hidden);
  private readonly reducedMotion = signal(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  private readonly userOverride = signal<'play' | 'pause' | null>(null);
  private readonly loadedOnce = signal(false);

  readonly activeImageIndex = signal(0);

  readonly hasContent = computed(() => {
    const demo = this.demo();
    if (!demo) {
      return false;
    }
    return demo.kind === 'video' ? !!demo.video : demo.images.length > 0;
  });

  readonly videoToShow = computed(() => {
    const demo = this.demo();
    return demo?.kind === 'video' ? demo.video : null;
  });

  readonly imagesToShow = computed(() => {
    const demo = this.demo();
    return demo?.kind === 'images' ? demo.images : [];
  });

  readonly shouldPlay = computed(() => {
    if (this.documentHidden() || this.hasError()) {
      return false;
    }
    if (this.userOverride() === 'pause') {
      return false;
    }
    if (this.userOverride() === 'play') {
      return true;
    }
    if (this.reducedMotion()) {
      return false;
    }
    return this.playTrigger() === 'hover' ? this.isHovered() : this.isVisible();
  });

  readonly showReducedMotionOverlay = computed(
    () => this.reducedMotion() && this.userOverride() !== 'play' && !!this.videoToShow()
  );

  readonly videoSrc = computed(() => (this.loadedOnce() ? this.videoToShow()?.url ?? null : null));

  constructor() {
    // Reset per-demo state whenever a new demo object comes in (e.g. this instance
    // gets reused for a different exercise in a live session or a card list).
    effect(() => {
      this.demo();
      this.hasError.set(false);
      this.activeImageIndex.set(0);
      this.userOverride.set(null);
    });

    // Lazily set the <source> only once the demo has actually become visible/hovered,
    // then keep it loaded even if it scrolls out of view again.
    effect(() => {
      if (this.isVisible() || this.isHovered()) {
        this.loadedOnce.set(true);
      }
    });

    // Drive the native <video> element's play/pause state from `shouldPlay`.
    effect(() => {
      const el = this.videoRef()?.nativeElement;
      if (!el) {
        return;
      }
      if (this.shouldPlay()) {
        el.play().catch(() => {
          // Autoplay can be rejected by the browser (e.g. no user gesture yet) -
          // the play/pause button still lets the user start it manually.
        });
      } else {
        el.pause();
      }
    });

    // Advance the image flipbook on a ~1s interval while it should be "playing".
    effect((onCleanup) => {
      const images = this.imagesToShow();
      if (images.length <= 1 || !this.shouldPlay()) {
        return;
      }

      const intervalId = window.setInterval(() => {
        this.activeImageIndex.update((i) => (i + 1) % images.length);
      }, 1000);

      onCleanup(() => window.clearInterval(intervalId));
    });

    const observer = new IntersectionObserver(
      ([entry]) => this.isVisible.set(entry.isIntersecting),
      { threshold: 0.25 }
    );
    observer.observe(this.hostElement);

    const onVisibilityChange = () => this.documentHidden.set(document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onReducedMotionChange = (event: MediaQueryListEvent) => this.reducedMotion.set(event.matches);
    reducedMotionQuery.addEventListener('change', onReducedMotionChange);

    this.destroyRef.onDestroy(() => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      reducedMotionQuery.removeEventListener('change', onReducedMotionChange);
    });
  }

  onMouseEnter(): void {
    this.isHovered.set(true);
  }

  onMouseLeave(): void {
    this.isHovered.set(false);
  }

  togglePlayback(): void {
    this.userOverride.set(this.shouldPlay() ? 'pause' : 'play');
  }

  onMediaError(): void {
    this.hasError.set(true);
  }
}
