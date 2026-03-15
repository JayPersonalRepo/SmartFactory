import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { AuthService, UserRole } from '../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar">
      <div class="logo-container">
        <div class="logo-icon">
          <svg class="icon-svg" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
        </div>
        <span class="logo-text">Smart<span>Factory</span></span>
      </div>

      <!-- Role Switcher (Simulator) -->
      <div class="role-switcher-card">
        <label>Active Identity</label>
        <div class="role-pill" (click)="toggleRoleMenu()">
          <span class="role-dot" [ngClass]="currentRole.toLowerCase().replace(' ', '-')"></span>
          <span class="role-name">{{ currentRole }}</span>
          <svg class="chevron" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"></polyline></svg>
        </div>
        <div class="role-dropdown animate-slide-up" *ngIf="showRoleMenu">
           <div class="role-option" *ngFor="let role of roles" (click)="switchRole(role)">
              <span class="role-dot" [ngClass]="role.toLowerCase().replace(' ', '-')"></span>
              {{ role }}
           </div>
        </div>
      </div>

      <nav class="nav-container">
        <div *ngFor="let group of filteredMenuGroups" class="nav-group">
          <div class="nav-group-label">{{ group.name }}</div>
          <ul class="nav-list">
            <li *ngFor="let item of group.items">
              <a [routerLink]="isRouteAvailable(item.route) ? [item.route] : null" 
                 (click)="onNavItemClick($event, item)"
                 routerLinkActive="active" 
                 class="nav-item"
                 [class.disabled-item]="!isRouteAvailable(item.route)">
                <span class="nav-icon" [innerHTML]="sanitize(item.iconSvg)"></span>
                <span class="nav-label">{{ item.label }}</span>
                <span *ngIf="item.badge" class="nav-badge" [ngClass]="item.badge === 'Alert' ? 'badge-danger' : 'badge-primary'">
                  {{ item.badge }}
                </span>
              </a>
            </li>
          </ul>
        </div>
      </nav>

      <div class="sidebar-footer">
        <div class="help-card">
          <div class="help-icon">
            <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          </div>
          <div class="help-content">
            <div class="help-title">Help Center</div>
            <div class="help-desc">Documentation</div>
          </div>
        </div>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 100%;
      height: 100vh;
      background: var(--bg-sidebar);
      display: flex;
      flex-direction: column;
      border-right: 1px solid var(--border);
      z-index: auto; /* Allow global modals (z-index 9999) to cover sidebar */
    }

    .logo-container {
      height: var(--header-height);
      display: flex;
      align-items: center;
      padding: 0 28px;
      gap: 14px;
      border-bottom: 1px solid var(--border);
    }

    .logo-icon {
      width: 40px;
      height: 40px;
      background: var(--primary-gradient);
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      box-shadow: 0 4px 12px rgba(79, 70, 229, 0.2);
      .icon-svg { width: 22px; height: 22px; }
    }

    .logo-text {
      font-size: 20px;
      font-weight: 700;
      color: var(--text-main);
      span { color: var(--primary); }
    }

    /* Role Switcher */
    .role-switcher-card {
      padding: 20px 24px; border-bottom: 1px solid var(--border); position: relative;
      label { font-size: 9px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; margin-bottom: 8px; display: block; letter-spacing: 0.5px; }
      .role-pill {
        display: flex; align-items: center; gap: 10px; padding: 10px 14px; background: #f8fafc; border-radius: 12px; cursor: pointer; border: 1px solid var(--border); transition: 0.2s;
        &:hover { border-color: var(--primary); }
        .role-dot { width: 8px; height: 8px; border-radius: 50%; &.admin { background: #3b82f6; } &.manager { background: #10b981; } &.supervisor { background: #f59e0b; } &.operator { background: #6366f1; } &.quality-inspector { background: #ec4899; } }
        .role-name { font-size: 13px; font-weight: 700; color: var(--text-main); flex: 1; }
        .chevron { width: 14px; color: var(--text-muted); }
      }
      .role-dropdown {
        position: absolute; top: 100%; left: 16px; right: 16px; background: #fff; border-radius: 12px; box-shadow: var(--shadow-premium); border: 1px solid var(--border); margin-top: 8px; z-index: 10; overflow: hidden;
        .role-option {
           padding: 12px 16px; font-size: 13px; font-weight: 600; color: var(--text-main); cursor: pointer; display: flex; align-items: center; gap: 10px; transition: 0.2s;
           &:hover { background: var(--primary-transparent); color: var(--primary); }
           .role-dot { width: 6px; height: 6px; border-radius: 50%; &.admin { background: #3b82f6; } &.manager { background: #10b981; } &.supervisor { background: #f59e0b; } &.operator { background: #6366f1; } &.quality-inspector { background: #ec4899; } }
        }
      }
    }

    .nav-container {
      flex: 1;
      overflow-y: auto;
      padding: 16px 12px;
      &::-webkit-scrollbar { width: 4px; }
      &::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
    }

    .nav-group { margin-bottom: 24px; }

    .nav-group-label {
      padding: 0 16px 8px;
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: var(--text-muted);
    }

    .nav-list { list-style: none; padding: 0; margin: 0; }

    .nav-item {
      display: flex;
      align-items: center;
      padding: 10px 16px;
      margin-bottom: 4px;
      border-radius: 10px;
      text-decoration: none;
      color: var(--text-sidebar);
      font-weight: 600;
      font-size: 13px;
      transition: all 0.2s ease;
      gap: 12px;

      &:hover {
        background: var(--primary-transparent);
        color: var(--primary);
        .nav-icon { color: var(--primary); }
      }

      &.active {
        background: var(--primary-gradient);
        color: #fff;
        box-shadow: 0 4px 12px rgba(79, 70, 229, 0.2);
        .nav-icon { color: white; }
        .nav-badge { background: rgba(255,255,255,0.25); color: white; }
      }
    }

    .nav-icon {
      width: 18px;
      height: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-muted);
      transition: all 0.2s ease;
      ::ng-deep svg { width: 18px; height: 18px; stroke-width: 2.2; }
    }

    .nav-label { flex: 1; }

    .nav-badge {
      font-size: 9px;
      font-weight: 800;
      padding: 2px 6px;
      border-radius: 6px;
    }

    .sidebar-footer { padding: 16px; border-top: 1px solid var(--border); }

    .help-card {
      background: #f8fafc;
      border-radius: 12px;
      padding: 12px;
      display: flex;
      align-items: center;
      gap: 12px;
      border: 1px solid var(--border);

      .help-icon {
        width: 32px;
        height: 32px;
        background: #fff;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--primary);
        border: 1px solid var(--border);
        .icon-svg { width: 16px; height: 16px; }
      }

      .help-title { font-size: 12px; font-weight: 700; color: var(--text-main); }
      .help-desc { font-size: 10px; color: var(--text-muted); }
    }
  `]
})
export class SidebarComponent implements OnInit {
  currentRole: UserRole = 'Admin';
  showRoleMenu = false;
  roles: UserRole[] = ['Admin', 'Manager', 'Supervisor', 'Operator', 'Quality Inspector'];

  constructor(private sanitizer: DomSanitizer, private authService: AuthService) { }

  ngOnInit() {
    this.authService.currentRole$.subscribe(role => {
      this.currentRole = role;
    });
  }

  toggleRoleMenu() { this.showRoleMenu = !this.showRoleMenu; }

  switchRole(role: UserRole) {
    this.authService.setRole(role);
    this.showRoleMenu = false;
  }

  sanitize(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  availableRoutes = ['/dashboard', '/machines', '/inventory', '/raw-materials', '/production', '/work-orders', '/quality', '/warehouse', '/logistics', '/purchase', '/vendors', '/workflow', '/reports', '/employees', '/maintenance', '/notifications', '/audit', '/settings'];

  isRouteAvailable(route: string): boolean {
    return this.availableRoutes.includes(route);
  }

  onNavItemClick(event: Event, item: any) {
    if (!this.isRouteAvailable(item.route)) {
      event.preventDefault();
      alert(`The ${item.label} module is currently being optimized for real-time operations.`);
    }
  }

  get filteredMenuGroups() {
    return this.menuGroups;
  }

  menuGroups = [
    {
      name: 'Main',
      items: [
        { iconSvg: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>', label: 'Dashboard', route: '/dashboard' },
        { iconSvg: '<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>', label: 'Production', route: '/production' },
        { iconSvg: '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>', label: 'Work Orders', route: '/work-orders', badge: '12' },
      ]
    },
    {
      name: 'Operations',
      items: [
        { iconSvg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>', label: 'Machines', route: '/machines' },
        { iconSvg: '<svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="7.5 4.21 12 6.81 16.5 4.21"></polyline><polyline points="7.5 19.79 7.5 14.6 3 12"></polyline><polyline points="21 12 16.5 14.6 16.5 19.79"></polyline><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>', label: 'Inventory', route: '/inventory' },
        { iconSvg: '<svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5z"></path><path d="M2 17l10 5 10-5"></path><path d="M2 12l10 5 10-5"></path></svg>', label: 'Raw Materials', route: '/raw-materials' },
        { iconSvg: '<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>', label: 'Quality Control', route: '/quality' },
        { iconSvg: '<svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>', label: 'Warehouse', route: '/warehouse' },
      ]
    },
    {
      name: 'Logistics',
      items: [
        { iconSvg: '<svg viewBox="0 0 24 24"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>', label: 'Dispatch & Logistics', route: '/logistics' },
        { iconSvg: '<svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>', label: 'Purchase Orders', route: '/purchase' },
        { iconSvg: '<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>', label: 'Vendors', route: '/vendors' },
      ]
    },
    {
      name: 'Human Resources',
      items: [
        { iconSvg: '<svg viewBox="0 0 24 24"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z"></path></svg>', label: 'Maintenance', route: '/maintenance' },
        { iconSvg: '<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>', label: 'Employees', route: '/employees' },
        { iconSvg: '<svg viewBox="0 0 24 24"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path><path d="M22 12A10 10 0 0 0 12 2v10z"></path></svg>', label: 'Reports', route: '/reports' },
        { iconSvg: '<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>', label: 'Workflow Management', route: '/workflow' },
      ]
    },
    {
      name: 'System',
      items: [
        { iconSvg: '<svg viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>', label: 'Notifications', route: '/notifications', badge: '5' },
        { iconSvg: '<svg viewBox="0 0 24 24"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>', label: 'Audit Logs', route: '/audit' },
        { iconSvg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>', label: 'Settings', route: '/settings' },
      ]
    }
  ];
}
