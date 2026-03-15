import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Notification {
    id: string;
    type: 'Critical' | 'Warning' | 'Info' | 'Success';
    category: 'System' | 'Operational' | 'Security';
    title: string;
    message: string;
    time: string;
    read: boolean;
}

@Component({
    selector: 'app-notifications',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="notifications-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>System Notifications</h1>
          <p>Real-time operational alerts and system signals</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" (click)="markAllAsRead()">Mark all as read</button>
          <button class="btn btn-primary" (click)="clearAll()">Clear All</button>
        </div>
      </header>

      <div class="notifications-layout">
        <div class="card feed-card">
          <div class="panel-header">
            <h3>Activity Feed</h3>
            <div class="filter-pills">
              <button *ngFor="let f of ['All', 'Critical', 'Warning', 'Info']" 
                      [class.active]="filter === f"
                      (click)="filter = f">{{ f }}</button>
            </div>
          </div>

          <div class="notifications-list">
            <div *ngFor="let n of filteredNotifications" 
                 class="notification-item" 
                 [class.unread]="!n.read"
                 [ngClass]="n.type.toLowerCase()">
              <div class="notif-icon">
                <svg *ngIf="n.type === 'Critical'" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                <svg *ngIf="n.type === 'Warning'" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                <svg *ngIf="n.type === 'Info'" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                <svg *ngIf="n.type === 'Success'" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </div>
              <div class="notif-content">
                <div class="notif-header">
                  <span class="notif-title">{{ n.title }}</span>
                  <span class="notif-time">{{ n.time }}</span>
                </div>
                <p class="notif-msg">{{ n.message }}</p>
                <div class="notif-meta">
                  <span class="notif-cat">{{ n.category }}</span>
                  <button class="action-link" (click)="toggleRead(n)">{{ n.read ? 'Mark Unread' : 'Acknowledge' }}</button>
                </div>
              </div>
            </div>
            
            <div *ngIf="filteredNotifications.length === 0" class="empty-state">
              <svg class="empty-icon" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
              <p>No notifications found in this category.</p>
            </div>
          </div>
        </div>

        <div class="side-panel">
          <div class="card summary-card">
            <h3>Alert Summary</h3>
            <div class="metric-item">
              <span class="m-label">Critical Alerts</span>
              <span class="m-val critical">2</span>
            </div>
            <div class="metric-item">
              <span class="m-label">Warning Level</span>
              <span class="m-val warning">5</span>
            </div>
            <div class="metric-item">
              <span class="m-label">System Health</span>
              <span class="m-val success">Normal</span>
            </div>
          </div>

          <div class="card preferences-card">
            <h3>Channel Preferences</h3>
            <div class="pref-item">
              <div class="pref-info">
                <span class="p-title">Email Alerts</span>
                <span class="p-desc">Send daily summaries</span>
              </div>
              <div class="toggle active"></div>
            </div>
            <div class="pref-item">
              <div class="pref-info">
                <span class="p-title">SMS Notifications</span>
                <span class="p-desc">Only for critical errors</span>
              </div>
              <div class="toggle"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .notifications-container { display: flex; flex-direction: column; gap: 32px; }

    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
      .header-actions { display: flex; gap: 12px; }
    }

    .notifications-layout { display: grid; grid-template-columns: 1fr 320px; gap: 24px; }

    .panel-header {
      padding: 24px 30px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border);
      h3 { font-size: 18px; font-weight: 800; color: var(--text-main); }
      .filter-pills { display: flex; gap: 8px; button { padding: 6px 14px; border: none; background: #f1f5f9; border-radius: 20px; font-size: 11px; font-weight: 800; color: var(--text-muted); cursor: pointer; transition: 0.2s; &.active { background: var(--primary); color: #fff; } } }
    }

    .notifications-list { min-height: 400px; }

    .notification-item {
      display: flex; gap: 20px; padding: 24px 30px; border-bottom: 1px solid var(--border); transition: 0.2s;
      &:last-child { border-bottom: none; }
      &.unread { background: #f8faff; .notif-title { font-weight: 800; } }
      &:hover { background: #fdfdfd; }

      .notif-icon {
        width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        svg { width: 22px; height: 22px; stroke: currentColor; fill: none; stroke-width: 2.2; }
      }

      &.critical .notif-icon { background: #fee2e2; color: #b91c1c; }
      &.warning .notif-icon { background: #fef3c7; color: #b45309; }
      &.info .notif-icon { background: #e0e7ff; color: #3730a3; }
      &.success .notif-icon { background: #dcfce7; color: #15803d; }

      .notif-content { flex: 1; display: flex; flex-direction: column; gap: 6px; }
      .notif-header { display: flex; justify-content: space-between; align-items: center; .notif-title { font-size: 15px; color: var(--text-main); } .notif-time { font-size: 12px; font-weight: 700; color: var(--text-muted); } }
      .notif-msg { font-size: 14px; color: var(--text-sidebar); line-height: 1.5; font-weight: 500; }
      .notif-meta {
        display: flex; justify-content: space-between; align-items: center; margin-top: 8px;
        .notif-cat { font-size: 10px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
        .action-link { border: none; background: none; font-size: 12px; font-weight: 700; color: var(--primary); cursor: pointer; &:hover { text-decoration: underline; } }
      }
    }

    .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 100px 0; color: var(--text-muted); gap: 16px; .empty-icon { width: 64px; height: 64px; opacity: 0.2; } p { font-weight: 700; } }

    .summary-card, .preferences-card { padding: 24px; h3 { font-size: 16px; font-weight: 800; color: var(--text-main); margin-bottom: 20px; } }
    
    .metric-item {
      display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px dashed var(--border);
      &:last-child { border-bottom: none; }
      .m-label { font-size: 13px; font-weight: 600; color: var(--text-muted); }
      .m-val { font-size: 13px; font-weight: 800; &.critical { color: #b91c1c; } &.warning { color: #b45309; } &.success { color: #15803d; } }
    }

    .pref-item {
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;
      .pref-info { display: flex; flex-direction: column; gap: 4px; .p-title { font-size: 13px; font-weight: 700; color: var(--text-main); } .p-desc { font-size: 11px; font-weight: 600; color: var(--text-muted); } }
      .toggle { width: 40px; height: 20px; background: #e2e8f0; border-radius: 20px; cursor: pointer; position: relative; transition: 0.3s; &::after { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; background: #fff; border-radius: 50%; transition: 0.3s; } &.active { background: var(--primary); &::after { left: 22px; } } }
    }
  `]
})
export class NotificationsComponent implements OnInit {
    filter: string = 'All';
    notifications: Notification[] = [
        { id: '1', type: 'Critical', category: 'Operational', title: 'Machine Failure: CNC-001', message: 'Main spindle motor on CNC-001 has entered thermal protection mode. Production halted.', time: '12 mins ago', read: false },
        { id: '2', type: 'Warning', category: 'Operational', title: 'Low Inventory: Lithium Powder', message: 'Current stock of Lithium Powder is below 150kg. Auto-replenishment triggered.', time: '45 mins ago', read: false },
        { id: '3', type: 'Success', category: 'Operational', title: 'Batch Completed: PRD-X402', message: 'Production batch PRD-X402 for Lithium Battery Mod-S successfully completed and verified.', time: '2 hours ago', read: true },
        { id: '4', type: 'Info', category: 'System', title: 'System Maintenance Scheduled', message: 'Scheduled database optimization will occur Sunday at 02:00 AM UTC.', time: '5 hours ago', read: true },
        { id: '5', type: 'Warning', category: 'Security', title: 'Unusual Login Attempt', message: 'Suspicious login attempt detected from IP 192.168.1.145 for user Rajesh K.', time: 'Yesterday', read: true },
        { id: '6', type: 'Critical', category: 'Operational', title: 'Dispatch Delayed: SHP-902', message: 'Logistics partner ECO-LOG has reported a delay in SHP-902 due to weather.', time: 'Yesterday', read: false }
    ];

    ngOnInit() { }

    get filteredNotifications() {
        if (this.filter === 'All') return this.notifications;
        return this.notifications.filter(n => n.type === this.filter);
    }

    toggleRead(n: Notification) {
        n.read = !n.read;
    }

    markAllAsRead() {
        this.notifications.forEach(n => n.read = true);
    }

    clearAll() {
        this.notifications = [];
    }
}
