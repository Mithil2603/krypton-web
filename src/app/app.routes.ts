import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'workouts' },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register').then((m) => m.Register)
  },
  {
    path: 'workouts',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/workouts/workout-list/workout-list').then((m) => m.WorkoutList)
  },
  {
    path: 'workouts/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/workouts/workout-detail/workout-detail').then((m) => m.WorkoutDetail)
  },
  {
    path: 'sessions/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/sessions/live-session/live-session').then((m) => m.LiveSession)
  },
  { path: '**', redirectTo: 'workouts' }
];
