import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/landing/landing').then((m) => m.Landing)
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register').then((m) => m.Register)
  },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/portal-shell/portal-shell').then((m) => m.PortalShell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard)
      },
      {
        path: 'workouts',
        loadComponent: () =>
          import('./features/workouts/workout-list/workout-list').then((m) => m.WorkoutList)
      },
      {
        path: 'workouts/:id',
        loadComponent: () =>
          import('./features/workouts/workout-detail/workout-detail').then((m) => m.WorkoutDetail)
      },
      {
        path: 'exercises',
        loadComponent: () =>
          import('./features/exercises/exercise-list/exercise-list').then((m) => m.ExerciseList)
      },
      {
        path: 'exercises/:id',
        loadComponent: () =>
          import('./features/exercises/exercise-detail/exercise-detail').then((m) => m.ExerciseDetail)
      },
      {
        path: 'sessions/:id',
        loadComponent: () =>
          import('./features/sessions/live-session/live-session').then((m) => m.LiveSession)
      },
      {
        path: 'admin/exercise-media',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/exercise-media-admin/exercise-media-admin').then(
            (m) => m.ExerciseMediaAdmin
          )
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
