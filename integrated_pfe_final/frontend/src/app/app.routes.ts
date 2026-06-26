import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { StudentsPage } from './pages/students-page/students-page';
import { Encadrants } from './pages/encadrants/encadrants';

import { ExportPdfComponent } from './pages/export-pdf/export-pdf';
import { StatsComponent } from './pages/dashboard/stats/stats';
import { SallesPage } from './pages/salles/salles';
import { ConfigurationPage } from './pages/configuration/configuration';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: 'login', redirectTo: '/dashboard', pathMatch: 'full' },
  { 
    path: 'dashboard', 
    component: DashboardComponent, 
    canActivate: [authGuard],
    children: [
        { path: 'stats', component: StatsComponent },
        { path: 'audit', loadComponent: () => import('./pages/dashboard/audit/audit').then(m => m.AuditComponent) },
        { path: 'configuration', component: ConfigurationPage },
        { path: 'students', component: StudentsPage },
        { path: 'encadrants', component: Encadrants },
        { path: 'salles', component: SallesPage },
        { path: 'export', component: ExportPdfComponent },

        { path: '', redirectTo: 'stats', pathMatch: 'full' }
    ]
  },
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' }
];