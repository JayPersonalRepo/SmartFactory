import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface Machine {
  id: string;
  name: string;
  status: 'Running' | 'Idle' | 'Maintenance';
  temperature: number;
  utilization: number;
  uptime: string;
  lastService: string;
}

@Component({
  selector: 'app-machine-monitoring',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="machine-monitoring-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Machine Monitoring</h1>
          <p>Real-time telemetry and health status for factory assets</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" (click)="refreshData()">
            <svg class="icon-svg" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
            <span>Refresh Telemetry</span>
          </button>
        </div>
      </header>

      <!-- Telemetry Highlights -->
      <section class="telemetry-grid">
        <div class="card stat-card" *ngFor="let stat of telemetryStats">
          <div class="stat-icon-box" [ngStyle]="{'background': stat.color + '15', 'color': stat.color}" [innerHTML]="sanitize(stat.iconSvg)"></div>
          <div class="stat-content">
            <span class="stat-label">{{ stat.label }}</span>
            <span class="stat-value">{{ stat.value }}</span>
          </div>
        </div>
      </section>

      <!-- Machine List Section -->
      <div class="card monitoring-card">
        <div class="card-header-row">
          <h3>Asset Status Directory</h3>
          <div class="filter-controls">
            <div class="search-wrap">
              <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input type="text" [(ngModel)]="searchQuery" (input)="applyFilters()" placeholder="Search by ID or Name...">
            </div>
            <select [(ngModel)]="statusFilter" (change)="applyFilters()" class="status-select">
              <option value="All">All Machines</option>
              <option value="Running">Running</option>
              <option value="Idle">Idle</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
        </div>

        <div class="table-scroll">
          <table class="monitoring-table">
            <thead>
              <tr>
                <th>Machine ID</th>
                <th>Asset Name</th>
                <th>Current Status</th>
                <th>Temperature</th>
                <th>Utilization</th>
                <th>Uptime</th>
                <th class="text-right">Monitoring</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let machine of filteredMachines">
                <td class="col-id">{{ machine.id }}</td>
                <td class="col-name">
                  <div class="name-cell">
                    <span class="main-name">{{ machine.name }}</span>
                    <span class="sub-name">Industrial Grade Asset</span>
                  </div>
                </td>
                <td class="col-status">
                  <span class="status-pill" [ngClass]="machine.status.toLowerCase()">
                    <span class="dot"></span>
                    {{ machine.status }}
                  </span>
                </td>
                <td class="col-temp">
                  <div class="temp-indicator" [ngClass]="getTempClass(machine.temperature)">
                    <span class="temp-val">{{ machine.temperature }}°C</span>
                    <div class="temp-bar-bg">
                      <div class="temp-bar-fill" [style.width.%]="(machine.temperature / 120) * 100"></div>
                    </div>
                  </div>
                </td>
                <td class="col-util">
                  <div class="util-box">
                    <span class="util-val">{{ machine.utilization }}%</span>
                    <svg viewBox="0 0 36 36" class="circular-chart" [ngClass]="getUtilClass(machine.utilization)">
                      <path class="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <path class="circle" [attr.stroke-dasharray]="machine.utilization + ', 100'" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    </svg>
                  </div>
                </td>
                <td class="col-uptime">
                  <div class="uptime-row">
                    <svg class="icon-svg clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <span>{{ machine.uptime }}</span>
                  </div>
                </td>
                <td class="col-actions text-right">
                  <button class="btn-detail" (click)="viewMachineDetails(machine)" title="View Full Telemetry">
                    <svg class="icon-svg" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Machine Detail Modal -->
      <div class="modal-backdrop" *ngIf="showDetailModal" (click)="closeDetailModal()">
        <div class="modal-card animate-slide-up" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Diagnostic Report: {{ selectedMachine?.name }}</h3>
            <button class="btn-close" (click)="closeDetailModal()">&times;</button>
          </div>
          <div class="modal-body">
            <div class="diagnostic-grid">
               <div class="diag-item">
                  <span class="diag-label">Asset ID</span>
                  <span class="diag-val">#{{ selectedMachine?.id }}</span>
               </div>
               <div class="diag-item">
                  <span class="diag-label">Operational Status</span>
                  <span class="diag-val status-color" [ngStyle]="{'color': selectedMachine?.status === 'Running' ? 'var(--success)' : 'var(--danger)'}">{{ selectedMachine?.status }}</span>
               </div>
               <div class="diag-item">
                  <span class="diag-label">Last Maintenance</span>
                  <span class="diag-val">{{ selectedMachine?.lastService }}</span>
               </div>
               <div class="diag-item">
                  <span class="diag-label">Thermal Stability</span>
                  <span class="diag-val">{{ selectedMachine?.temperature }}°C ({{ getTempClass(selectedMachine?.temperature || 0) === 'safe' ? 'Optimal' : 'High' }})</span>
               </div>
            </div>
            <div class="telemetry-chart-placeholder">
               <svg class="icon-svg" viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
               <span>Live Telemetry Stream Active (120Hz)</span>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="closeDetailModal()">Close Diagnostics</button>
            <button class="btn btn-primary" (click)="onServiceRequest()">Download Full Logs (PDF)</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .machine-monitoring-container { display: flex; flex-direction: column; gap: 32px; }
    
    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
    }

    /* Telemetry Highlights */
    .telemetry-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 24px; }
    .stat-card {
      padding: 24px; display: flex; align-items: center; gap: 20px;
      .stat-icon-box {
        width: 52px; height: 52px; border-radius: 12px; display: flex; align-items: center; justify-content: center;
        ::ng-deep svg { width: 24px; height: 24px; stroke-width: 2.2; }
      }
      .stat-label { font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.8px; display: block; }
      .stat-value { font-size: 24px; font-weight: 800; color: var(--text-main); }
    }

    /* Monitoring Card & Table */
    .monitoring-card { padding: 0; }
    .card-header-row {
      padding: 24px 32px; border-bottom: 1px solid var(--border);
      display: flex; justify-content: space-between; align-items: center;
      h3 { font-size: 18px; font-weight: 700; color: var(--text-main); }
    }

    .filter-controls { display: flex; gap: 16px; align-items: center; }
    .search-wrap {
      display: flex; align-items: center; gap: 10px; padding: 8px 16px; background: #fafbfc; border: 1px solid var(--border-strong); border-radius: 10px;
      width: 280px;
      .icon-svg { width: 16px; height: 16px; color: var(--text-muted); }
      input { background: none; border: none; outline: none; width: 100%; font-family: inherit; font-size: 13.5px; font-weight: 500; }
    }
    .status-select { padding: 8px 16px; border-radius: 10px; border: 1px solid var(--border-strong); background: #fff; font-family: inherit; font-size: 13.5px; font-weight: 600; cursor: pointer; }

    .monitoring-table {
      width: 100%; border-collapse: collapse;
      th { padding: 18px 32px; background: #fafbfc; border-bottom: 1px solid var(--border-strong); color: var(--text-muted); font-size: 11px; font-weight: 800; text-transform: uppercase; text-align: left; }
      td { padding: 20px 32px; border-bottom: 1px solid var(--border); font-size: 14px; color: var(--text-sidebar); }
      tr:last-child td { border-bottom: none; }
      tr:hover td { background: #fcfdfe; }

      .col-id { font-weight: 700; color: var(--text-muted); font-family: 'JetBrains Mono', monospace; font-size: 12.5px; }
      .name-cell { display: flex; flex-direction: column; gap: 2px; }
      .main-name { font-weight: 700; color: var(--text-main); }
      .sub-name { font-size: 11px; color: var(--text-muted); }

      .status-pill {
        display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 700;
        .dot { width: 6px; height: 6px; border-radius: 50%; }
        &.running { background: #dcfce7; color: #15803d; .dot { background: #22c55e; } }
        &.idle { background: #fef3c7; color: #b45309; .dot { background: #f59e0b; } }
        &.maintenance { background: #fee2e2; color: #b91c1c; .dot { background: #ef4444; } }
      }

      .temp-indicator {
        display: flex; flex-direction: column; gap: 6px; width: 100px;
        .temp-val { font-size: 13px; font-weight: 700; }
        .temp-bar-bg { height: 4px; background: #f1f5f9; border-radius: 4px; overflow: hidden; }
        .temp-bar-fill { height: 100%; border-radius: 4px; transition: width 0.5s ease; }
        &.safe .temp-val { color: var(--success); }
        &.safe .temp-bar-fill { background: var(--success); }
        &.warn .temp-val { color: var(--warning); }
        &.warn .temp-bar-fill { background: var(--warning); }
        &.crit .temp-val { color: var(--danger); }
        &.crit .temp-bar-fill { background: var(--danger); }
      }

      .util-box {
        display: flex; align-items: center; gap: 12px;
        .util-val { font-weight: 800; font-size: 14px; min-width: 40px; }
        .circular-chart { width: 24px; height: 24px; display: block; }
        &.high { .util-val { color: var(--success); } .circle { stroke: var(--success); } }
        &.mid { .util-val { color: var(--warning); } .circle { stroke: var(--warning); } }
        &.low { .util-val { color: var(--danger); } .circle { stroke: var(--danger); } }
      }

      .circle-bg { fill: none; stroke: #eee; stroke-width: 3.8; }
      .circle { fill: none; stroke-width: 3.8; stroke-linecap: round; transition: stroke-dasharray 0.3s ease; }

      .uptime-row {
        display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--text-muted);
        .clock { width: 14px; height: 14px; stroke-width: 3; }
      }

      .btn-detail {
        width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; background: #fff; border: 1px solid var(--border-strong); border-radius: 8px; cursor: pointer; color: var(--text-muted);
        &:hover { color: var(--primary); border-color: var(--primary); background: var(--primary-transparent); }
        .icon-svg { width: 18px; height: 18px; }
      }
    }

    /* Diagnostics Modal */
    .modal-backdrop {
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(4px);
      display: flex; align-items: center; justify-content: center; z-index: 1000;
    }
    .modal-card { background: #fff; border-radius: var(--radius-xl); width: 100%; max-width: 500px; box-shadow: var(--shadow-premium); overflow: hidden; }
    .modal-header {
      padding: 24px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;
      h3 { font-size: 18px; font-weight: 700; color: var(--text-main); }
      .btn-close { background: none; border: none; font-size: 28px; cursor: pointer; color: var(--text-muted); }
    }
    .modal-body { padding: 24px; display: flex; flex-direction: column; gap: 24px; }
    
    .diagnostic-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .diag-item {
      display: flex; flex-direction: column; gap: 4px;
      .diag-label { font-size: 10px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
      .diag-val { font-size: 14px; font-weight: 700; color: var(--text-main); }
    }

    .telemetry-chart-placeholder {
      height: 120px; background: #fafbfc; border: 1px dashed var(--border-strong); border-radius: 12px;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
      color: var(--primary); font-size: 12px; font-weight: 700;
      .icon-svg { width: 32px; height: 32px; stroke-width: 1.5; color: var(--primary-light); }
    }

    .modal-footer { padding: 20px 24px; border-top: 1px solid var(--border); background: #fafbfc; display: flex; justify-content: flex-end; gap: 12px; }
  `]
})
export class MachineMonitoringComponent implements OnInit {
  constructor(private sanitizer: DomSanitizer) { }

  sanitize(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  machines: Machine[] = [
    { id: 'M-1024', name: 'CNC Milling M2', status: 'Running', temperature: 42, utilization: 88, uptime: '142h 12m', lastService: '2026-02-15' },
    { id: 'M-1025', name: 'Heavy Press P1', status: 'Running', temperature: 58, utilization: 92, uptime: '89h 45m', lastService: '2026-03-01' },
    { id: 'M-1026', name: 'Laser Cutter L4', status: 'Idle', temperature: 24, utilization: 0, uptime: '0h 0m', lastService: '2026-02-28' },
    { id: 'M-1027', name: 'Assembly Robot R1', status: 'Maintenance', temperature: 31, utilization: 12, uptime: '4h 22m', lastService: '2026-03-09' },
    { id: 'M-1028', name: 'Flow Controller F9', status: 'Running', temperature: 89, utilization: 96, uptime: '512h 08m', lastService: '2026-01-20' },
    { id: 'M-1029', name: 'Packaging Line K2', status: 'Running', temperature: 45, utilization: 74, uptime: '12h 30m', lastService: '2026-03-05' }
  ];

  filteredMachines: Machine[] = [];
  searchQuery: string = '';
  statusFilter: string = 'All';
  showDetailModal = false;
  selectedMachine: Machine | null = null;

  telemetryStats = [
    { label: 'Total Assets', value: '18', color: '#4f46e5', iconSvg: '<svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>' },
    { label: 'Live Running', value: '14', color: '#10b981', iconSvg: '<svg viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>' },
    { label: 'High Temp Alert', value: '1', color: '#dc2626', iconSvg: '<svg viewBox="0 0 24 24"><path d="M12 9v4"></path><path d="M12 17h.01"></path><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path></svg>' },
    { label: 'Avg Utilization', value: '82%', color: '#0ea5e9', iconSvg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>' }
  ];

  ngOnInit() {
    this.filteredMachines = [...this.machines];
  }

  refreshData() {
    // Simulated refresh: slightly randomize values
    this.machines.forEach(m => {
      if (m.status === 'Running') {
        m.temperature = Math.min(100, Math.max(30, m.temperature + (Math.random() * 4 - 2)));
        m.utilization = Math.min(100, Math.max(50, m.utilization + (Math.random() * 2 - 1)));
      }
    });
    this.applyFilters();
  }

  applyFilters() {
    this.filteredMachines = this.machines.filter(m => {
      const matchesSearch = m.id.includes(this.searchQuery) || m.name.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesStatus = this.statusFilter === 'All' || m.status === this.statusFilter;
      return matchesSearch && matchesStatus;
    });
  }

  getTempClass(temp: number): string {
    if (temp > 85) return 'crit';
    if (temp > 60) return 'warn';
    return 'safe';
  }

  getUtilClass(util: number): string {
    if (util > 80) return 'high';
    if (util > 40) return 'mid';
    return 'low';
  }

  viewMachineDetails(machine: Machine) {
    this.selectedMachine = machine;
    this.showDetailModal = true;
  }

  closeDetailModal() {
    this.showDetailModal = false;
  }

  onServiceRequest() {
    alert('Compiling comprehensive telemetry logs for ' + this.selectedMachine?.name + '...');
  }
}
