import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface AuditLog {
   id: string;
   user: string;
   role: string;
   action: string;
   category: 'Security' | 'Operation' | 'System';
   target: string;
   time: string;
   status: 'Success' | 'Failure';
}

@Component({
   selector: 'app-audit-logs',
   standalone: true,
   imports: [CommonModule, FormsModule],
   template: `
    <div class="audit-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Identity & Audit</h1>
          <p>Immutable ledger of system interactions and operational signals</p>
        </div>
        <div class="header-actions">
           <div class="search-box">
             <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
             <input type="text" [(ngModel)]="searchQuery" placeholder="Search logs...">
          </div>
          <button class="btn btn-primary" (click)="exportLogs()">Export Audit Trail</button>
        </div>
      </header>

      <section class="audit-controls">
        <div class="card filter-card">
           <div class="control-group">
              <label>Event Category</label>
              <select class="form-select" [(ngModel)]="categoryFilter">
                 <option value="All">All Categories</option>
                 <option value="Security">Security Events</option>
                 <option value="Operation">Operational Actions</option>
                 <option value="System">System Signals</option>
              </select>
           </div>
           <div class="control-group">
              <label>Timeframe</label>
              <select class="form-select">
                 <option>Last 24 Hours</option>
                 <option>Last 7 Days</option>
                 <option>Last 30 Days</option>
                 <option>Custom Range</option>
              </select>
           </div>
        </div>
      </section>

      <div class="audit-layout">
        <div class="card logs-card">
          <div class="timeline">
            <div *ngFor="let log of filteredLogs" class="log-entry">
               <div class="log-indicator" [ngClass]="log.category.toLowerCase()"></div>
               <div class="log-time">{{ log.time }}</div>
               <div class="log-main">
                  <div class="log-header">
                     <span class="user-pill">
                        <img [src]="'https://i.pravatar.cc/150?u=' + log.user" class="u-avatar">
                        {{ log.user }}
                     </span>
                     <span class="action-tag">{{ log.action }}</span>
                     <span class="target-ref">{{ log.target }}</span>
                  </div>
                  <div class="log-footer">
                     <span class="role-badge">{{ log.role }}</span>
                     <span class="status-marker" [ngClass]="log.status.toLowerCase()">
                        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="20 6 9 17 4 12" *ngIf="log.status === 'Success'"></polyline><line x1="15" y1="9" x2="9" y2="15" *ngIf="log.status === 'Failure'"></line><line x1="9" y1="9" x2="15" y2="15" *ngIf="log.status === 'Failure'"></line></svg>
                        {{ log.status }}
                     </span>
                  </div>
               </div>
            </div>
            
            <div *ngIf="filteredLogs.length === 0" class="empty-logs">
               <p>No audit signals detected for current filter settings.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
   styles: [`
    .audit-container { display: flex; flex-direction: column; gap: 24px; }

    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
      .header-actions { display: flex; gap: 12px; align-items: center; }
    }

    .audit-controls {
       .filter-card {
          padding: 20px 30px; display: flex; gap: 32px;
          .control-group { display: flex; flex-direction: column; gap: 8px; label { font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; } }
       }
    }

    .logs-card { padding: 40px 30px; }

    .timeline { display: flex; flex-direction: column; gap: 0; border-left: 2px solid #f1f5f9; margin-left: 40px; }

    .log-entry {
       display: flex; position: relative; padding: 24px 0 24px 40px;
       &::before { content: ''; position: absolute; left: -10px; top: 32px; width: 18px; height: 18px; background: #fff; border: 4px solid var(--primary); border-radius: 50%; z-index: 2; transition: 0.2s; }
       &:hover::before { transform: scale(1.2); }
       
       .log-indicator { position: absolute; left: -2px; top: 0; bottom: 0; width: 2px; }
       .log-time { position: absolute; left: -120px; top: 32px; width: 100px; text-align: right; font-size: 12px; font-weight: 800; color: var(--text-muted); }

       .log-main { flex: 1; background: #fafbfc; border: 1px solid var(--border); padding: 16px 20px; border-radius: 12px; display: flex; flex-direction: column; gap: 12px; transition: 0.2s; &:hover { border-color: var(--primary); background: #fff; box-shadow: 0 4px 12px rgba(0,0,0,0.03); } }
       
       .log-header {
          display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
          .user-pill { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 800; color: var(--text-main); background: #fff; padding: 4px 10px; border-radius: 20px; border: 1px solid var(--border); .u-avatar { width: 20px; height: 20px; border-radius: 50%; } }
          .action-tag { font-size: 13px; font-weight: 700; color: var(--text-sidebar); }
          .target-ref { font-size: 13px; font-weight: 800; font-family: 'JetBrains Mono', monospace; color: var(--primary); }
       }

       .log-footer {
          display: flex; gap: 16px; align-items: center;
          .role-badge { font-size: 10px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; background: #eee; padding: 2px 8px; border-radius: 4px; }
          .status-marker {
             display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 800;
             svg { width: 12px; height: 12px; stroke-width: 3; fill: none; stroke: currentColor; }
             &.success { color: #15803d; }
             &.failure { color: #b91c1c; }
          }
       }
       
       &.security::before { border-color: #ef4444; }
       &.operation::before { border-color: #3b82f6; }
       &.system::before { border-color: #10b981; }
    }

    .search-box { display: flex; align-items: center; gap: 10px; padding: 8px 16px; background: #fafbfc; border-radius: 10px; border: 1px solid var(--border-strong); .icon-svg { width: 14px; color: var(--text-muted); } input { background: none; border: none; outline: none; font-size: 13px; font-weight: 600; width: 200px; } }
    .form-select { background: #fafbfc; border: 1px solid var(--border-strong); padding: 8px 12px; border-radius: 10px; font-size: 13px; font-weight: 600; color: var(--text-sidebar); outline: none; width: 180px; }

    .empty-logs { padding: 60px 0; text-align: center; color: var(--text-muted); font-weight: 700; }
  `]
})
export class AuditLogsComponent implements OnInit {
   searchQuery: string = '';
   categoryFilter: string = 'All';

   logs: AuditLog[] = [
      { id: '1', user: 'Rajesh Kumar', role: 'Admin', action: 'Modified System Settings', category: 'System', target: 'GLOBAL_THRESHOLD_OEE', time: '14:22:15', status: 'Success' },
      { id: '2', user: 'Meena Sathe', role: 'Manager', action: 'Created Work Order', category: 'Operation', target: 'WO-2026-X12', time: '13:45:10', status: 'Success' },
      { id: '3', user: 'Amit Sharma', role: 'Operator', action: 'Failed Login Attempt', category: 'Security', target: 'IP: 192.168.1.4', time: '13:12:05', status: 'Failure' },
      { id: '4', user: 'Rajesh Kumar', role: 'Admin', action: 'Deleted Workforce Record', category: 'Operation', target: 'EMP-9024', time: '12:05:45', status: 'Success' },
      { id: '5', user: 'Suresh Varma', role: 'Supervisor', action: 'Batch Stage Transition', category: 'Operation', target: 'BATCH-X402 → STORAGE', time: '11:20:00', status: 'Success' },
      { id: '6', user: 'System Bot', role: 'System', action: 'Automatic Stock Replenishment', category: 'System', target: 'INV-RAW-LITHIUM', time: '09:00:15', status: 'Success' },
      { id: '7', user: 'Amit Sharma', role: 'Operator', action: 'Access Denied: Quality Lab', category: 'Security', target: 'ZONE-RESTRICTED-A', time: '08:45:30', status: 'Failure' }
   ];

   ngOnInit() { }

   get filteredLogs() {
      return this.logs.filter(l => {
         const matchesSearch = l.user.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
            l.action.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
            l.target.toLowerCase().includes(this.searchQuery.toLowerCase());
         const matchesCat = this.categoryFilter === 'All' || l.category === this.categoryFilter;
         return matchesSearch && matchesCat;
      });
   }

   exportLogs() {
      alert(`Compiling immutable audit trail for forensic audit... 256KB package generated.`);
   }
}
