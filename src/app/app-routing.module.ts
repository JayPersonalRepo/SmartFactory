import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LayoutComponent } from './core/layout/layout.component';
import { authGuard } from './core/guards/auth.guard';

const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'machines',
        loadComponent: () => import('./features/machines/machine-monitoring.component').then(m => m.MachineMonitoringComponent)
      },
      {
        path: 'inventory',
        loadComponent: () => import('./features/inventory/inventory.component').then(m => m.InventoryComponent)
      },
      {
        path: 'raw-materials',
        loadComponent: () => import('./features/raw-materials/raw-materials.component').then(m => m.RawMaterialsComponent)
      },
      {
        path: 'production',
        loadComponent: () => import('./features/production/production.component').then(m => m.ProductionComponent)
      },
      {
        path: 'work-orders',
        loadComponent: () => import('./features/work-orders/work-orders.component').then(m => m.WorkOrdersComponent)
      },
      {
        path: 'quality',
        loadComponent: () => import('./features/quality-control/quality-control.component').then(m => m.QualityControlComponent)
      },
      {
        path: 'warehouse',
        loadComponent: () => import('./features/warehouse/warehouse-management.component').then(m => m.WarehouseManagementComponent)
      },
      {
        path: 'logistics',
        loadComponent: () => import('./features/logistics/dispatch-logistics.component').then(m => m.DispatchLogisticsComponent)
      },
      {
        path: 'purchase',
        loadComponent: () => import('./features/purchase-orders/purchase-orders.component').then(m => m.PurchaseOrdersComponent)
      },
      {
        path: 'vendors',
        loadComponent: () => import('./features/vendors/vendors.component').then(m => m.VendorsComponent)
      },
      {
        path: 'workflow',
        loadComponent: () => import('./features/workflow/workflow-management.component').then(m => m.WorkflowManagementComponent)
      },
      {
        path: 'reports',
        loadComponent: () => import('./features/reports/reports.component').then(m => m.ReportsComponent)
      },
      {
        path: 'employees',
        loadComponent: () => import('./features/employees/employees.component').then(m => m.EmployeesComponent)
      },
      {
        path: 'maintenance',
        loadComponent: () => import('./features/maintenance/maintenance.component').then(m => m.MaintenanceComponent)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./features/notifications/notifications.component').then(m => m.NotificationsComponent)
      },
      {
        path: 'audit',
        loadComponent: () => import('./features/audit-logs/audit-logs.component').then(m => m.AuditLogsComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent)
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
