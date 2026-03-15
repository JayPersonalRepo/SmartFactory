import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface InspectionRecord {
    id: string;
    batch: string;
    inspector: string;
    defects: number;
    status: 'Pending' | 'Passed' | 'Failed';
    timestamp: string;
}

@Component({
    selector: 'app-quality-control',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="quality-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Quality Control</h1>
          <p>Compliance monitoring and manufacturing defect audits</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" title="Export Audit Log" (click)="onExport()">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          </button>
          <button class="btn btn-primary" (click)="openDefectModal()">
            <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white; width: 18px; height: 18px;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            <span>Report Defect</span>
          </button>
        </div>
      </header>

      <!-- Dashboard Highlights -->
      <section class="stats-grid">
        <div class="card stat-card" *ngFor="let stat of summaryStats">
          <div class="stat-icon" [ngStyle]="{'background': stat.color + '15', 'color': stat.color}" [innerHTML]="sanitize(stat.iconSvg)"></div>
          <div class="stat-info">
            <span class="stat-label">{{ stat.label }}</span>
            <span class="stat-value">{{ stat.value }}</span>
          </div>
        </div>
      </section>

      <!-- Inspection Records -->
      <div class="card table-card">
        <div class="table-header-tools">
          <div class="search-box">
            <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input type="text" [(ngModel)]="searchQuery" (input)="applyFilters()" placeholder="Search by ID, Batch or Inspector...">
          </div>
          <div class="filter-tools">
            <select [(ngModel)]="statusFilter" (change)="applyFilters()" class="status-select">
              <option value="All">All Statuses</option>
              <option value="Passed">Passed</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
          </div>
        </div>

        <div class="table-wrap">
          <table class="audit-table">
            <thead>
              <tr>
                <th>Inspection ID</th>
                <th>Production Batch</th>
                <th>Inspector</th>
                <th>Defects Found</th>
                <th>Audit Status</th>
                <th>Timestamp</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let record of filteredRecords" [class.alert-row]="record.status === 'Failed'">
                <td class="col-id">{{ record.id }}</td>
                <td class="col-batch">
                  <div class="batch-cell">
                    <span class="batch-name">#{{ record.batch }}</span>
                    <span class="batch-sub">Smart Hub Series</span>
                  </div>
                </td>
                <td class="col-inspector">
                  <div class="inspector-chip">
                    <div class="avatar-small">{{ record.inspector.charAt(0) }}</div>
                    <span>{{ record.inspector }}</span>
                  </div>
                </td>
                <td class="col-defects">
                  <span class="defect-val" [class.hazardous]="record.defects > 5">{{ record.defects }} Issues</span>
                </td>
                <td class="col-status">
                  <span class="status-pill" [ngClass]="record.status.toLowerCase()">
                    <span class="dot"></span>
                    {{ record.status }}
                  </span>
                </td>
                <td class="col-time">{{ record.timestamp }}</td>
                <td class="col-actions text-right">
                  <button class="btn-icon" (click)="viewAudit(record)" title="View Detailed Audit">
                    <svg class="icon-svg" viewBox="0 0 24 24"><path d="M22 12s-3-7-10-7-10 7-10 7 3 7 10 7 10-7 10-7z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Report Defect Modal -->
      <div class="modal-backdrop" *ngIf="showDefectModal" (click)="closeDefectModal()">
        <div class="modal-content animate-slide-up" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Defect Reporting System</h3>
            <button class="btn-close" (click)="closeDefectModal()">&times;</button>
          </div>
          <div class="modal-body">
            <form class="defect-form">
              <div class="form-row">
                <div class="field">
                  <label>Affected Batch</label>
                  <select [(ngModel)]="newDefect.batch" name="batch">
                    <option value="8829-A">#8829-A</option>
                    <option value="8830-B">#8830-B</option>
                    <option value="8831-C">#8831-C</option>
                  </select>
                </div>
                <div class="field">
                  <label>Severity Level</label>
                  <select [(ngModel)]="newDefect.severity" name="severity">
                    <option value="Minor">Minor</option>
                    <option value="Major">Major</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>
              <div class="field">
                <label>Defect Description</label>
                <textarea rows="3" [(ngModel)]="newDefect.description" name="desc" placeholder="Describe the quality issue observed..."></textarea>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="closeDefectModal()">Cancel</button>
            <button class="btn btn-primary" (click)="submitDefect()">Log Quality Defect</button>
          </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .quality-container { display: flex; flex-direction: column; gap: 32px; }
    
    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
    }

    /* Stats Grid */
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 24px; }
    .stat-card {
      padding: 24px; display: flex; align-items: center; gap: 16px;
      .stat-icon {
        width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center;
        ::ng-deep svg { width: 22px; height: 22px; stroke-width: 2.2; }
      }
      .stat-label { font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; }
      .stat-value { font-size: 24px; font-weight: 800; color: var(--text-main); display: block; }
    }

    /* Table & Tools */
    .table-card { padding: 0; overflow: hidden; }
    .table-header-tools {
      padding: 24px 30px; border-bottom: 1px solid var(--border);
      display: flex; justify-content: space-between; align-items: center;
    }
    .search-box {
      display: flex; align-items: center; gap: 12px; padding: 10px 18px; 
      background: #fafbfc; border: 1px solid var(--border-strong); border-radius: 10px; width: 380px;
      .icon-svg { width: 18px; height: 18px; color: var(--text-muted); }
      input { background: none; border: none; outline: none; width: 100%; font-family: inherit; font-weight: 500; font-size: 14px; }
    }
    .status-select {
      padding: 10px 16px; border-radius: 10px; border: 1px solid var(--border-strong); 
      background: #fff; font-family: inherit; font-size: 13.5px; font-weight: 600; cursor: pointer;
    }

    .audit-table {
      width: 100%; border-collapse: collapse;
      th { padding: 18px 30px; background: #fafbfc; border-bottom: 1px solid var(--border-strong); text-align: left; font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.5px; }
      td { padding: 22px 30px; border-bottom: 1px solid var(--border); font-size: 14px; }
      tr:last-child td { border-bottom: none; }
      tr:hover td { background: #fcfdfe; }
      tr.alert-row td { background: #fff1f2 !important; }

      .col-id { font-family: 'JetBrains Mono', monospace; font-weight: 700; color: var(--text-muted); font-size: 12px; }
      .batch-cell { display: flex; flex-direction: column; gap: 2px; }
      .batch-name { font-weight: 700; color: var(--text-main); }
      .batch-sub { font-size: 11px; color: var(--text-muted); }

      .inspector-chip {
        display: inline-flex; align-items: center; gap: 10px; padding: 6px 14px 6px 8px; 
        background: #f1f5f9; border-radius: 20px; font-weight: 700; font-size: 12.5px; color: var(--text-sidebar);
        .avatar-small { width: 24px; height: 24px; background: var(--primary); color: #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; }
      }

      .defect-val { font-weight: 700; color: var(--success); &.hazardous { color: var(--danger); } }

      .status-pill {
        display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 700;
        .dot { width: 6px; height: 6px; border-radius: 50%; }
        &.passed { background: #dcfce7; color: #15803d; .dot { background: #22c55e; } }
        &.pending { background: #fef3c7; color: #b45309; .dot { background: #f59e0b; } }
        &.failed { background: #fee2e2; color: #b91c1c; .dot { background: #ef4444; } }
      }
      
      .col-time { font-weight: 600; color: var(--text-muted); font-size: 13px; }

      .btn-icon {
        width: 36px; height: 36px; border-radius: 8px; border: 1px solid var(--border-strong); background: #fff; cursor: pointer; color: var(--text-muted);
        &:hover { color: var(--primary); border-color: var(--primary); background: var(--primary-transparent); }
        .icon-svg { width: 18px; height: 18px; }
      }
    }

    /* Modal */
    .modal-backdrop {
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(4px);
      display: flex; align-items: center; justify-content: center; z-index: 1000;
    }
    .modal-content { background: #fff; border-radius: var(--radius-xl); width: 100%; max-width: 550px; box-shadow: var(--shadow-premium); overflow: hidden; }
    .modal-header {
      padding: 24px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;
      h3 { font-size: 20px; font-weight: 700; color: var(--text-main); }
      .btn-close { background: none; border: none; font-size: 28px; cursor: pointer; color: var(--text-muted); }
    }
    .modal-body { padding: 30px; }
    .defect-form { display: flex; flex-direction: column; gap: 24px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    .field {
      display: flex; flex-direction: column; gap: 8px;
      label { font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; }
      input, select, textarea {
        padding: 12px; border-radius: 10px; border: 1px solid var(--border-strong);
        font-family: inherit; font-size: 14.5px; font-weight: 500; outline: none;
        &:focus { border-color: var(--primary); }
      }
    }
    .modal-footer { padding: 24px 30px; border-top: 1px solid var(--border); background: #fafbfc; display: flex; justify-content: flex-end; gap: 12px; }
  `]
})
export class QualityControlComponent implements OnInit {
    constructor(private sanitizer: DomSanitizer) { }

    sanitize(html: string): SafeHtml {
        return this.sanitizer.bypassSecurityTrustHtml(html);
    }

    records: InspectionRecord[] = [
        { id: 'QA-8802', batch: '8829-A', inspector: 'Arjun Sharma', defects: 0, status: 'Passed', timestamp: 'Today, 10:45 AM' },
        { id: 'QA-8803', batch: '8830-B', inspector: 'Priya Patel', defects: 8, status: 'Failed', timestamp: 'Today, 09:12 AM' },
        { id: 'QA-8804', batch: '8831-C', inspector: 'Rahul Verma', defects: 2, status: 'Passed', timestamp: 'Yesterday, 04:30 PM' },
        { id: 'QA-8805', batch: '8832-D', inspector: 'Ananya Iyer', defects: 1, status: 'Pending', timestamp: 'Today, 02:00 PM' },
        { id: 'QA-8806', batch: '8833-E', inspector: 'Priya Patel', defects: 0, status: 'Passed', timestamp: 'Yesterday, 11:00 AM' }
    ];

    filteredRecords: InspectionRecord[] = [];
    searchQuery: string = '';
    statusFilter: string = 'All';
    showDefectModal = false;
    newDefect = { batch: '8829-A', severity: 'Minor', description: '' };

    summaryStats = [
        { label: 'Total Audits', value: '412', color: '#4f46e5', iconSvg: '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>' },
        { label: 'Pass Rate', value: '98.4%', color: '#10b981', iconSvg: '<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>' },
        { label: 'Pending Review', value: '4', color: '#f59e0b', iconSvg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>' },
        { label: 'Defect Alerts', value: '2', color: '#ef4444', iconSvg: '<svg viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>' }
    ];

    ngOnInit() {
        this.applyFilters();
    }

    applyFilters() {
        this.filteredRecords = this.records.filter(r => {
            const matchesSearch = r.id.includes(this.searchQuery) ||
                r.batch.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                r.inspector.toLowerCase().includes(this.searchQuery.toLowerCase());
            const matchesStatus = this.statusFilter === 'All' || r.status === this.statusFilter;
            return matchesSearch && matchesStatus;
        });
    }

    onExport() {
        alert('Generating Quality Audit Report (Excel)...');
    }

    openDefectModal() {
        this.showDefectModal = true;
    }

    closeDefectModal() {
        this.showDefectModal = false;
    }

    submitDefect() {
        alert(`Quality Defect logged for Batch ${this.newDefect.batch}. Maintenance team has been notified.`);
        this.closeDefectModal();
        this.newDefect.description = '';
    }

    viewAudit(record: InspectionRecord) {
        alert(`Viewing detailed quality breakdown for Audit ${record.id}...`);
    }
}
