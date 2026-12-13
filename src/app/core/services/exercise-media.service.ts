import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ExerciseMedia,
  LinkExerciseMediaRequest,
  MissingVideoExercise,
  PagedResponse,
  UploadExerciseMediaMeta
} from '../models/exercise-media.models';

@Injectable({ providedIn: 'root' })
export class ExerciseMediaService {
  private readonly http = inject(HttpClient);

  getMedia(exerciseId: number): Observable<ExerciseMedia[]> {
    return this.http.get<ExerciseMedia[]>(`${environment.apiUrl}/admin/exercises/${exerciseId}/media`);
  }

  uploadVideo(exerciseId: number, file: File, meta: UploadExerciseMediaMeta): Observable<ExerciseMedia> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('sourceName', meta.sourceName);
    formData.append('license', meta.license);
    formData.append('angle', meta.angle);
    formData.append('isPrimary', String(meta.isPrimary));
    if (meta.sourceUrl) {
      formData.append('sourceUrl', meta.sourceUrl);
    }
    if (meta.creator) {
      formData.append('creator', meta.creator);
    }

    return this.http.post<ExerciseMedia>(`${environment.apiUrl}/admin/exercises/${exerciseId}/media`, formData);
  }

  linkVideo(exerciseId: number, request: LinkExerciseMediaRequest): Observable<ExerciseMedia> {
    return this.http.post<ExerciseMedia>(
      `${environment.apiUrl}/admin/exercises/${exerciseId}/media/link`,
      request
    );
  }

  setPrimary(mediaId: number): Observable<void> {
    return this.http.put<void>(`${environment.apiUrl}/admin/media/${mediaId}/primary`, {});
  }

  deleteMedia(mediaId: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/admin/media/${mediaId}`);
  }

  getMissingVideoExercises(page: number, pageSize: number): Observable<PagedResponse<MissingVideoExercise>> {
    const params = new HttpParams().set('page', page).set('pageSize', pageSize);
    return this.http.get<PagedResponse<MissingVideoExercise>>(
      `${environment.apiUrl}/admin/exercises/missing-video`,
      { params }
    );
  }
}
