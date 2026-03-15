import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Operations Overview</h1>
          <p>Real-time performance analytics for your facility</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary btn-icon-only" title="Refresh" (click)="onRefresh()">
            <svg class="icon-svg" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
          </button>
          <button class="btn btn-primary" (click)="onNewWorkOrder()">
            <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white; width: 18px; height: 18px;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            <span>New Work Order</span>
          </button>
        </div>
      </header>

      <!-- Key Metrics -->
      <section class="metrics-grid">
        <div class="card metric-card" *ngFor="let m of mainMetrics">
          <div class="metric-icon" [ngStyle]="{'background': m.color + '15', 'color': m.color}" [innerHTML]="sanitize(m.iconSvg)"></div>
          <div class="metric-body">
            <span class="metric-label">{{ m.label }}</span>
            <span class="metric-value">{{ m.value }}</span>
            <div class="metric-footer">
              <span class="trend" [ngClass]="m.trendUp ? 'up' : 'down'">
                <svg *ngIf="m.trendUp" class="icon-svg" viewBox="0 0 24 24" style="width: 14px; height: 14px; stroke-width: 3;"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
                <svg *ngIf="!m.trendUp" class="icon-svg" viewBox="0 0 24 24" style="width: 14px; height: 14px; stroke-width: 3;"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline><polyline points="17 18 23 18 23 12"></polyline></svg>
                {{ m.trend }}%
              </span>
              <span class="trend-label">vs last month</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Main Charts -->
      <section class="charts-section">
        <div class="card chart-card lg">
          <div class="card-header">
            <h3>Production Output</h3>
            <div class="header-tools">
              <span class="badge badge-primary">Real-time</span>
            </div>
          </div>
          <div class="line-chart-sim">
            <svg viewBox="0 0 400 150" class="chart-svg">
              <defs>
                <linearGradient id="chartGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" style="stop-color:var(--primary);stop-opacity:0.2" />
                  <stop offset="100%" style="stop-color:var(--primary);stop-opacity:0" />
                </linearGradient>
              </defs>
              <path class="chart-path" d="M0,120 Q50,80 100,100 T200,60 T300,80 T400,40" fill="none" stroke="var(--primary)" stroke-width="3" stroke-linecap="round" />
              <path class="chart-area" d="M0,120 Q50,80 100,100 T200,60 T300,80 T400,40 V150 H0 Z" fill="url(#chartGrad)" />
            </svg>
            <div class="chart-labels">
              <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
            </div>
          </div>
        </div>

        <div class="card chart-card sm">
          <div class="card-header">
            <h3>Machine Utilization</h3>
          </div>
          <div class="bar-chart-sim">
            <div class="bar-group" *ngFor="let b of utilizationData">
              <div class="bar-pill">
                <div class="bar-fill" [ngStyle]="{'height': b.value + '%', 'background': b.color}"></div>
              </div>
              <span class="bar-name">{{ b.id }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Bottom Widgets -->
      <section class="widgets-grid">
        <!-- Activities -->
        <div class="card widget-card">
          <div class="card-header">
            <h3>System Activities</h3>
            <button class="btn-link">View History</button>
          </div>
          <div class="activity-timeline">
            <div class="activity-item" *ngFor="let act of recentActivities">
              <div class="activity-icon" [ngStyle]="{'background': act.color + '15', 'color': act.color}" [innerHTML]="sanitize(act.iconSvg)"></div>
              <div class="activity-content">
                <p class="activity-msg"><strong>{{ act.user }}</strong> {{ act.action }}</p>
                <span class="activity-time">{{ act.time }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Alerts -->
        <div class="card widget-card">
          <div class="card-header">
            <h3>Critical Alerts</h3>
            <span class="badge badge-danger">High Priority</span>
          </div>
          <div class="alerts-list">
            <div class="alert-item" *ngFor="let al of maintenanceAlerts" [ngClass]="al.severity">
              <div class="alert-icon">
                <svg class="icon-svg" viewBox="0 0 24 24" style="color: var(--danger);"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
              </div>
              <div class="alert-content">
                <p class="alert-title">{{ al.machine }}</p>
                <p class="alert-desc">{{ al.issue }}</p>
              </div>
              <span class="alert-due">{{ al.due }}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .dashboard-container { display: flex; flex-direction: column; gap: 32px; }
    
    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; font-weight: 500; }
    }

    .header-actions { display: flex; gap: 12px; }

    .btn-icon-only {
      width: 44px; height: 44px; padding: 0; justify-content: center;
      background: #fff; border: 1px solid var(--border-strong); color: var(--text-muted);
      cursor: pointer; transition: 0.2s;
      &:hover { color: var(--primary); border-color: var(--primary-light); background: var(--primary-transparent); }
      .icon-svg { width: 22px; height: 22px; }
    }

    /* Metrics Grid */
    .metrics-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 24px;
    }

    .metric-card {
      padding: 24px; display: flex; align-items: flex-start; gap: 20px;
      &:hover { transform: translateY(-3px); }
    }

    .metric-icon {
      width: 52px; height: 52px; border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      ::ng-deep svg { width: 24px; height: 24px; stroke-width: 2.2; }
    }

    .metric-body {
      display: flex; flex-direction: column;
      .metric-label { font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.8px; }
      .metric-value { font-size: 28px; font-weight: 800; color: var(--text-main); margin-top: 2px; }
    }

    .metric-footer {
      display: flex; align-items: center; gap: 8px; margin-top: 6px; font-size: 11px;
      .trend {
        display: flex; align-items: center; gap: 4px; font-weight: 700;
        &.up { color: var(--success); }
        &.down { color: var(--danger); }
      }
      .trend-label { color: var(--text-muted); font-weight: 500; }
    }

    /* Charts */
    .charts-section {
      display: grid; grid-template-columns: 2fr 1fr; gap: 24px;
      @media (max-width: 1000px) { grid-template-columns: 1fr; }
    }

    .chart-card {
      padding: 24px;
      min-height: 350px;
      display: flex; flex-direction: column;
    }

    .card-header {
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;
      h3 { font-size: 16px; font-weight: 700; color: var(--text-main); }
    }

    .line-chart-sim {
      flex: 1; display: flex; flex-direction: column;
      .chart-svg { width: 100%; height: 200px; overflow: visible; }
      .chart-labels { display: flex; justify-content: space-between; margin-top: 16px; font-size: 11px; font-weight: 700; color: var(--text-muted); }
    }

    /* Widgets */
    .widgets-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 24px;
    }

    .widget-card { padding: 24px; }

    .activity-timeline { display: flex; flex-direction: column; gap: 20px; margin-top: 8px; }
    .activity-item { display: flex; gap: 16px; align-items: center; }
    .activity-icon {
      width: 40px; height: 40px; border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      ::ng-deep svg { width: 18px; height: 18px; stroke-width: 2.2; }
    }
    .activity-msg { font-size: 13.5px; margin: 0; color: var(--text-main); }
    .activity-time { font-size: 11.5px; color: var(--text-muted); font-weight: 500; }

    .alerts-list { display: flex; flex-direction: column; gap: 12px; margin-top: 8px; }
    .alert-item {
      display: flex; align-items: center; gap: 16px; padding: 14px; border-radius: 12px;
      background: #fafafa; border: 1px solid var(--border);
      &.danger { border-left: 4px solid var(--danger); }
      &.warning { border-left: 4px solid var(--warning); }
    }

    .alert-title { font-size: 13.5px; font-weight: 700; margin: 0; color: var(--text-main); }
    .alert-desc { font-size: 11.5px; color: var(--text-muted); margin-top: 1px; }
    .alert-due { margin-left: auto; font-size: 10px; font-weight: 700; text-transform: uppercase; color: var(--danger); }

    .btn-link { background: none; border: none; color: var(--primary); font-weight: 700; font-size: 13px; cursor: pointer; }
  `]
})
export class DashboardComponent {
  constructor(private sanitizer: DomSanitizer, private router: Router) { }

  sanitize(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  onRefresh() {
    alert('Refreshed real-time operations data.');
  }

  onNewWorkOrder() {
    this.router.navigate(['/work-orders']);
  }

  mainMetrics = [
    {
      label: 'Production Today',
      value: '4,280',
      iconSvg: '<svg viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"></path></svg>',
      color: '#4f46e5',
      trend: 12.5,
      trendUp: true
    },
    {
      label: 'Active Work Orders',
      value: '142',
      iconSvg: '<svg viewBox="0 0 24 24"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect></svg>',
      color: '#7c3aed',
      trend: 2.1,
      trendUp: true
    },
    {
      label: 'Overall Efficiency',
      value: '94.2%',
      iconSvg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
      color: '#059669',
      trend: 4.8,
      trendUp: true
    },
    {
      label: 'Quality Score',
      value: '99.8%',
      iconSvg: '<svg viewBox="0 0 24 24"><polyline points="22 11.08 12 15 2 11.08 12 2 22 11.08"></polyline><polyline points="2 11.08 12 22 22 11.08"></polyline></svg>',
      color: '#0891b2',
      trend: 1.2,
      trendUp: false
    }
  ];

  utilizationData = [
    { id: 'Line A', value: 85, color: '#4f46e5' },
    { id: 'Line B', value: 72, color: '#4f46e5' },
    { id: 'Line C', value: 94, color: '#059669' },
    { id: 'Line D', value: 61, color: '#d97706' },
    { id: 'Line E', value: 48, color: '#dc2626' }
  ];

  recentActivities = [
    {
      user: 'Sarah Miller',
      action: 'completed quality audit on Batch #8829',
      time: '12 mins ago',
      color: '#059669',
      iconSvg: '<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>'
    },
    {
      user: 'Operations',
      action: 'released Order #1042',
      time: '45 mins ago',
      color: '#4f46e5',
      iconSvg: '<svg viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>'
    },
    {
      user: 'System Control',
      action: 'Zone 4 Fluxtuation',
      time: '1.5 hrs ago',
      color: '#d97706',
      iconSvg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>'
    }
  ];

  maintenanceAlerts = [
    { machine: 'CNC Milling M2', issue: 'Coolant pressure below threshold', due: 'ASAP', severity: 'danger' },
    { machine: 'Heavy Press P1', issue: 'Regular bearing check', due: 'In 2 days', severity: 'warning' }
  ];
}
