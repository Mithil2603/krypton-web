import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ExerciseMediaService } from '../../../core/services/exercise-media.service';
import { ExerciseMedia, MissingVideoExercise } from '../../../core/models/exercise-media.models';
import { MediaAngle } from '../../../core/models/exercise.models';
import { extractErrorMessage } from '../../../core/utils/error.util';
import { Badge, Button, Card, ErrorText, FormField, MutedText } from '../../../shared/ui';

@Component({
  selector: 'app-exercise-media-admin',
  imports: [ReactiveFormsModule, Card, Button, Badge, FormField, ErrorText, MutedText],
  templateUrl: './exercise-media-admin.html'
})
export class ExerciseMediaAdmin implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly mediaService = inject(ExerciseMediaService);

  private static readonly PAGE_SIZE = 10;

  readonly missingVideos = signal<MissingVideoExercise[]>([]);
  readonly missingTotal = signal(0);
  readonly missingPage = signal(1);
  readonly loadingMissing = signal(true);
  readonly missingError = signal<string | null>(null);

  readonly selectedExerciseId = signal<number | null>(null);
  readonly selectedExerciseName = signal<string | null>(null);
  readonly media = signal<ExerciseMedia[]>([]);
  readonly loadingMedia = signal(false);
  readonly mediaError = signal<string | null>(null);

  readonly selectedFile = signal<File | null>(null);
  readonly saving = signal(false);
  readonly saveError = signal<string | null>(null);

  readonly linkForm = this.fb.group({
    url: ['', Validators.required],
    posterUrl: [''],
    durationSeconds: [null as number | null],
    angle: ['Front' as MediaAngle, Validators.required],
    sourceName: ['', Validators.required],
    sourceUrl: [''],
    license: ['', Validators.required],
    creator: [''],
    isPrimary: [false]
  });

  readonly uploadMetaForm = this.fb.group({
    angle: ['Front' as MediaAngle, Validators.required],
    sourceName: ['', Validators.required],
    sourceUrl: [''],
    license: ['', Validators.required],
    creator: [''],
    isPrimary: [false]
  });

  get missingTotalPages(): number {
    return Math.max(1, Math.ceil(this.missingTotal() / ExerciseMediaAdmin.PAGE_SIZE));
  }

  ngOnInit(): void {
    this.loadMissing(1);
  }

  loadMissing(page: number): void {
    this.loadingMissing.set(true);
    this.missingError.set(null);

    this.mediaService.getMissingVideoExercises(page, ExerciseMediaAdmin.PAGE_SIZE).subscribe({
      next: (response) => {
        this.missingVideos.set(response.items);
        this.missingTotal.set(response.totalCount);
        this.missingPage.set(response.page);
        this.loadingMissing.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.missingError.set(extractErrorMessage(err));
        this.loadingMissing.set(false);
      }
    });
  }

  selectExercise(exercise: MissingVideoExercise): void {
    this.selectedExerciseId.set(exercise.id);
    this.selectedExerciseName.set(exercise.name);
    this.saveError.set(null);
    this.linkForm.reset({ angle: 'Front', isPrimary: false });
    this.uploadMetaForm.reset({ angle: 'Front', isPrimary: false });
    this.selectedFile.set(null);
    this.loadMedia(exercise.id);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile.set(input.files?.[0] ?? null);
  }

  submitLink(): void {
    const exerciseId = this.selectedExerciseId();
    if (!exerciseId || this.linkForm.invalid || this.saving()) {
      return;
    }

    this.saving.set(true);
    this.saveError.set(null);

    const value = this.linkForm.getRawValue();

    this.mediaService
      .linkVideo(exerciseId, {
        url: value.url!,
        posterUrl: value.posterUrl || null,
        durationSeconds: value.durationSeconds,
        angle: value.angle as MediaAngle,
        sourceName: value.sourceName!,
        sourceUrl: value.sourceUrl || null,
        license: value.license!,
        creator: value.creator || null,
        isPrimary: value.isPrimary!
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.linkForm.reset({ angle: 'Front', isPrimary: false });
          this.loadMedia(exerciseId);
          this.loadMissing(this.missingPage());
        },
        error: (err: HttpErrorResponse) => {
          this.saveError.set(extractErrorMessage(err));
          this.saving.set(false);
        }
      });
  }

  submitUpload(): void {
    const exerciseId = this.selectedExerciseId();
    const file = this.selectedFile();
    if (!exerciseId || !file || this.uploadMetaForm.invalid || this.saving()) {
      return;
    }

    this.saving.set(true);
    this.saveError.set(null);

    const value = this.uploadMetaForm.getRawValue();

    this.mediaService
      .uploadVideo(exerciseId, file, {
        sourceName: value.sourceName!,
        sourceUrl: value.sourceUrl || null,
        license: value.license!,
        creator: value.creator || null,
        angle: value.angle as MediaAngle,
        isPrimary: value.isPrimary!
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.selectedFile.set(null);
          this.uploadMetaForm.reset({ angle: 'Front', isPrimary: false });
          this.loadMedia(exerciseId);
          this.loadMissing(this.missingPage());
        },
        error: (err: HttpErrorResponse) => {
          this.saveError.set(extractErrorMessage(err));
          this.saving.set(false);
        }
      });
  }

  setPrimary(mediaId: number): void {
    const exerciseId = this.selectedExerciseId();
    if (!exerciseId) {
      return;
    }

    this.mediaService.setPrimary(mediaId).subscribe({
      next: () => this.loadMedia(exerciseId),
      error: (err: HttpErrorResponse) => this.mediaError.set(extractErrorMessage(err))
    });
  }

  deleteMedia(mediaId: number): void {
    const exerciseId = this.selectedExerciseId();
    if (!exerciseId) {
      return;
    }

    this.mediaService.deleteMedia(mediaId).subscribe({
      next: () => {
        this.loadMedia(exerciseId);
        this.loadMissing(this.missingPage());
      },
      error: (err: HttpErrorResponse) => this.mediaError.set(extractErrorMessage(err))
    });
  }

  private loadMedia(exerciseId: number): void {
    this.loadingMedia.set(true);
    this.mediaError.set(null);

    this.mediaService.getMedia(exerciseId).subscribe({
      next: (media) => {
        this.media.set(media);
        this.loadingMedia.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.mediaError.set(extractErrorMessage(err));
        this.loadingMedia.set(false);
      }
    });
  }
}
