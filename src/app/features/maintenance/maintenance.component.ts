import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface MaintenanceTask {
    id: string;
    machineId: string;
    type: 'Preventive' | 'Corrective' | 'Predictive';
    priority: 'Critical' | 'High' | 'Medium' | 'Low';
    status: 'Scheduled' | 'In Progress' | 'Completed' | 'Overdue';
    assignedTo: string;
    dueDate: string;
    lastService: string;
}

@Component({
    selector: 'app-maintenance',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="maintenance-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Asset Maintenance</h1>
          <p>Real-time machine health monitoring and task orchestration</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" (click)="showReportModal = true">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            <span>Report Breakdown</span>
          </button>
          <button class="btn btn-primary" (click)="showAddTaskModal = true">
            <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            <span>Schedule Task</span>
          </button>
        </div>
      </header>

      <!-- KPI Dashboard -->
      <section class="kpi-grid">
        <div class="card kpi-card">
          <div class="kpi-icon uptime">
            <svg viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>
          </div>
          <div class="kpi-info">
            <span class="kpi-label">System Uptime</span>
            <span class="kpi-value">99.8%</span>
            <span class="kpi-trend positive">+0.2% vs last month</span>
          </div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-icon mttr">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          </div>
          <div class="kpi-info">
            <span class="kpi-label">Avg MTTR</span>
            <span class="kpi-value">1.4h</span>
            <span class="kpi-trend positive">-12% (Improving)</span>
          </div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-icon pending">
            <svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
          </div>
          <div class="kpi-info">
            <span class="kpi-label">Open Work Orders</span>
            <span class="kpi-value">24</span>
            <span class="kpi-trend warning">4 Overdue</span>
          </div>
        </div>
      </section>

      <!-- Active Maintenance Tasks -->
      <div class="card tasks-card">
        <div class="panel-header">
          <div class="title-meta">
            <h3>Active Maintenance Schedule</h3>
            <span class="subtitle">Real-time task orchestration</span>
          </div>
          <div class="filter-actions">
            <div class="search-box">
              <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input type="text" [(ngModel)]="searchQuery" placeholder="Search machine or task...">
            </div>
            <select class="form-select" [(ngModel)]="statusFilter">
              <option value="All">All Status</option>
              <option value="Scheduled">Scheduled</option>
              <option value="In Progress">In Progress</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>
        </div>

        <div class="table-scroll">
          <table class="maintenance-table">
            <thead>
              <tr>
                <th>Work Order</th>
                <th>Machine ID</th>
                <th>Task Type</th>
                <th>Priority</th>
                <th>Technician</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let task of filteredTasks">
                <td class="font-mono">#{{ task.id }}</td>
                <td>
                  <div class="machine-ref">
                    <span class="m-dot" [ngClass]="task.priority.toLowerCase()"></span>
                    {{ task.machineId }}
                  </div>
                </td>
                <td>
                  <span class="type-tag" [ngClass]="task.type.toLowerCase()">{{ task.type }}</span>
                </td>
                <td>
                  <span class="priority-badge" [ngClass]="task.priority.toLowerCase()">{{ task.priority }}</span>
                </td>
                <td>
                  <div class="tech-info">
                    <img [src]="'https://i.pravatar.cc/150?u=' + task.assignedTo" class="tech-avatar">
                    <span>{{ task.assignedTo }}</span>
                  </div>
                </td>
                <td>{{ task.dueDate }}</td>
                <td>
                  <span class="status-pill" [ngClass]="task.status.toLowerCase().replace(' ', '-')">{{ task.status }}</span>
                </td>
                <td>
                  <button class="btn-icon" (click)="updateStatus(task)">
                    <svg viewBox="0 0 24 24"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Report Breakdown Modal -->
      <div class="modal-overlay" *ngIf="showReportModal">
        <div class="modal-card animate-slide-up">
          <div class="modal-header">
            <h3>Report Machine Breakdown</h3>
            <button class="close-btn" (click)="showReportModal = false">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Select Machine</label>
              <select class="form-control" [(ngModel)]="newReport.machineId">
                <option value="CNC-001">CNC Precision Milling-001</option>
                <option value="ARM-022">Robotic Arm-022</option>
                <option value="HT-404">Heat Treatment-404</option>
              </select>
            </div>
            <div class="form-group">
              <label>Issue Description</label>
              <textarea class="form-control" rows="3" [(ngModel)]="newReport.desc" placeholder="Describe the symptoms..."></textarea>
            </div>
            <div class="form-group">
              <label>Priority level</label>
              <div class="priority-selector">
                <button *ngFor="let p of ['Low', 'Medium', 'High', 'Critical']" 
                        [class.active]="newReport.priority === p"
                        (click)="newReport.priority = p">{{ p }}</button>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showReportModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="submitReport()">Log Corrective Action</button>
          </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .maintenance-container { display: flex; flex-direction: column; gap: 32px; }

    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
      .header-actions { display: flex; gap: 12px; }
    }

    .subtitle { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-top: 4px; }

    /* KPI Cards */
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; }
    .kpi-card {
      padding: 24px; display: flex; align-items: center; gap: 20px;
      .kpi-icon {
        width: 56px; height: 56px; border-radius: 12px; display: flex; align-items: center; justify-content: center;
        svg { width: 28px; height: 28px; stroke-width: 2.2; fill: none; stroke: currentColor; }
        &.uptime { background: #dcfce7; color: #15803d; }
        &.mttr { background: #dbeafe; color: #1d4ed8; }
        &.pending { background: #fef3c7; color: #b45309; }
      }
      .kpi-info {
        display: flex; flex-direction: column; gap: 4px;
        .kpi-label { font-size: 12px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; }
        .kpi-value { font-size: 24px; font-weight: 800; color: var(--text-main); }
        .kpi-trend { font-size: 11px; font-weight: 700; &.positive { color: #15803d; } &.warning { color: #b91c1c; } }
      }
    }

    /* Tasks Table */
    .tasks-card {
      padding: 0; overflow: hidden;
      .panel-header {
        padding: 24px 30px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border);
        .filter-actions { display: flex; gap: 16px; align-items: center; }
      }
    }

    .maintenance-table {
      width: 100%; border-collapse: collapse;
      th { padding: 18px 30px; background: #fafbfc; text-align: left; font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; border-bottom: 1px solid var(--border); }
      td { padding: 18px 30px; border-bottom: 1px solid var(--border); font-size: 14px; font-weight: 600; color: var(--text-sidebar); }
      .font-mono { font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 700; color: var(--primary); }
      
      .machine-ref {
        display: flex; align-items: center; gap: 10px;
        .m-dot { width: 8px; height: 8px; border-radius: 50%; &.critical { background: #b91c1c; box-shadow: 0 0 8px #b91c1c; } &.high { background: #ea580c; } &.medium { background: #f59e0b; } &.low { background: #10b981; } }
      }

      .type-tag { padding: 4px 10px; border-radius: 6px; font-size: 10px; font-weight: 800; text-transform: uppercase; &.preventive { background: #eff6ff; color: #1e40af; } &.corrective { background: #fff1f2; color: #9f1239; } &.predictive { background: #f0fdf4; color: #166534; } }

      .priority-badge { padding: 4px 8px; border-radius: 4px; font-size: 10px; border: 1px solid transparent; &.critical { color: #b91c1c; border-color: #fecaca; background: #fef2f2; } &.high { color: #c2410c; border-color: #fed7aa; background: #fff7ed; } &.medium { color: #b45309; border-color: #fde68a; background: #fffbeb; } &.low { color: #15803d; border-color: #bbf7d0; background: #f0fdf4; } }

      .tech-info { display: flex; align-items: center; gap: 10px; .tech-avatar { width: 28px; height: 28px; border-radius: 50%; border: 1.5px solid #fff; box-shadow: 0 2px 4px rgba(0,0,0,0.1); } }

      .status-pill { padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; &.scheduled { background: #f1f5f9; color: #475569; } &.in-progress { background: #e0e7ff; color: #3730a3; } &.overdue { background: #fee2e2; color: #b91c1c; } &.completed { background: #dcfce7; color: #15803d; } }

      .btn-icon { width: 32px; height: 32px; border: none; background: #f1f5f9; border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--text-muted); transition: 0.2s; &:hover { background: var(--primary-transparent); color: var(--primary); } svg { width: 16px; height: 16px; stroke-width: 2.2; fill: none; stroke: currentColor; } }
    }

    .search-box { display: flex; align-items: center; gap: 10px; padding: 8px 16px; background: #fafbfc; border-radius: 10px; border: 1px solid var(--border-strong); .icon-svg { width: 14px; color: var(--text-muted); } input { background: none; border: none; outline: none; font-size: 13px; font-weight: 600; width: 200px; } }
    .form-select { background: #fafbfc; border: 1px solid var(--border-strong); padding: 8px 12px; border-radius: 10px; font-size: 13px; font-weight: 600; color: var(--text-sidebar); outline: none; &:focus { border-color: var(--primary); } }

    /* Modal Styles */
    .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.4); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal-card { background: #fff; width: 500px; border-radius: 20px; box-shadow: var(--shadow-premium); overflow: hidden; }
    .modal-header { padding: 24px 30px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; h3 { font-size: 20px; font-weight: 800; color: var(--text-main); } .close-btn { background: none; border: none; font-size: 28px; color: var(--text-muted); cursor: pointer; } }
    .modal-body { padding: 30px; display: flex; flex-direction: column; gap: 20px; .form-group { display: flex; flex-direction: column; gap: 8px; label { font-size: 13px; font-weight: 700; color: var(--text-main); } } }
    .modal-footer { padding: 24px 30px; background: #f8fafc; border-top: 1px solid var(--border); display: flex; justify-content: flex-end; gap: 12px; }
    
    .form-control { padding: 12px; border: 1.5px solid var(--border-strong); border-radius: 10px; font-size: 14px; font-weight: 500; outline: none; transition: 0.2s; &:focus { border-color: var(--primary); box-shadow: 0 0 0 4px var(--primary-transparent); } }
    .priority-selector { display: flex; gap: 8px; button { flex: 1; padding: 10px; border: 1.5px solid var(--border-strong); border-radius: 8px; background: #fff; font-size: 12px; font-weight: 700; color: var(--text-muted); cursor: pointer; transition: 0.2s; &.active { background: var(--primary); border-color: var(--primary); color: #fff; } } }
  `]
})
export class MaintenanceComponent implements OnInit {
    searchQuery: string = '';
    statusFilter: string = 'All';
    showReportModal: boolean = false;
    showAddTaskModal: boolean = false;

    newReport: any = {
        machineId: 'CNC-001',
        desc: '',
        priority: 'Medium'
    };

    tasks: MaintenanceTask[] = [
        { id: 'MT-1024', machineId: 'CNC Precision-001', type: 'Preventive', priority: 'Medium', status: 'Scheduled', assignedTo: 'Rajesh K.', dueDate: '2026-03-12', lastService: '2026-02-12' },
        { id: 'MT-1025', machineId: 'Robotic Arm-022', type: 'Corrective', priority: 'Critical', status: 'In Progress', assignedTo: 'Amit S.', dueDate: '2026-03-10', lastService: '2026-03-01' },
        { id: 'MT-1026', machineId: 'HT Furnace-404', type: 'Predictive', priority: 'High', status: 'In Progress', assignedTo: 'Meena P.', dueDate: '2026-03-11', lastService: '2026-02-28' },
        { id: 'MT-1027', machineId: 'Conveyor-A1', type: 'Preventive', priority: 'Low', status: 'Overdue', assignedTo: 'Suresh V.', dueDate: '2026-03-08', lastService: '2026-01-15' },
        { id: 'MT-1028', machineId: 'Pneumatic Press-P2', type: 'Corrective', priority: 'Critical', status: 'Scheduled', assignedTo: 'Vikram R.', dueDate: '2026-03-10', lastService: '2026-02-20' },
    ];

    ngOnInit() { }

    get filteredTasks() {
        return this.tasks.filter(t => {
            const matchesSearch = t.machineId.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                t.id.toLowerCase().includes(this.searchQuery.toLowerCase());
            const matchesStatus = this.statusFilter === 'All' || t.status === this.statusFilter;
            return matchesSearch && matchesStatus;
        });
    }

    updateStatus(task: MaintenanceTask) {
        const statuses: MaintenanceTask['status'][] = ['Scheduled', 'In Progress', 'Completed', 'Overdue'];
        const currentIndex = statuses.indexOf(task.status);
        task.status = statuses[(currentIndex + 1) % statuses.length];
    }

    submitReport() {
        const newTask: MaintenanceTask = {
            id: 'MT-' + Math.floor(1000 + Math.random() * 9000),
            machineId: this.newReport.machineId,
            type: 'Corrective',
            priority: this.newReport.priority,
            status: 'In Progress',
            assignedTo: 'On-Call Tech',
            dueDate: new Date().toISOString().split('T')[0],
            lastService: 'Now'
        };

        this.tasks.unshift(newTask);
        this.showReportModal = false;
        this.newReport = { machineId: 'CNC-001', desc: '', priority: 'Medium' };
        alert(`Corrective action logged for ${newTask.machineId}. Technician dispatched.`);
    }
}
