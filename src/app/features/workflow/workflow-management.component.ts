import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface WorkflowStage {
  id: number;
  label: string;
  icon: string;
  description: string;
}

interface ProductionBatch {
  id: string;
  product: string;
  currentStageId: number; // 0: Production, 1: Quality, 2: Warehouse, 3: Dispatch
  startTime: string;
  priority: 'High' | 'Medium' | 'Low';
  logs: { stage: string; timestamp: string; note: string }[];
}

@Component({
  selector: 'app-workflow-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="workflow-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Workflow Management</h1>
          <p>End-to-end industrial process orchestration and lifecycle tracking</p>
        </div>
        <div class="header-actions">
           <button class="btn btn-secondary" (click)="onRefresh()">
            <svg class="icon-svg" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
            <span>Sync System</span>
          </button>
          <button class="btn btn-primary" (click)="createNewBatch()">
            <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            <span>Initiate Batch</span>
          </button>
        </div>
      </header>

      <!-- Active Batch Monitor -->
      <div class="main-layout">
        <div class="batch-list-panel">
          <div class="panel-header">
            <h3>Active Production Batches</h3>
            <span class="count">{{ batches.length }} running processes</span>
          </div>
          <div class="batch-grid">
            <div class="card batch-card" *ngFor="let batch of batches" 
                 [class.active]="selectedBatch?.id === batch.id"
                 (click)="selectBatch(batch)">
              <div class="batch-header">
                <span class="batch-id">#{{ batch.id }}</span>
                <span class="priority-tag" [ngClass]="batch.priority.toLowerCase()">{{ batch.priority }}</span>
              </div>
              <div class="batch-info">
                <span class="product-name">{{ batch.product }}</span>
                <span class="start-time">Started {{ batch.startTime }}</span>
              </div>
              <div class="compact-stepper">
                <div class="step-dot" *ngFor="let s of stages; let i = index" 
                     [class.completed]="batch.currentStageId > i"
                     [class.current]="batch.currentStageId === i">
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Workflow Stepper & Detail Panel -->
        <div class="workflow-panel card" *ngIf="selectedBatch">
          <div class="panel-header-main">
            <div class="header-info">
              <h2>Batch Orchestration: {{ selectedBatch.id }}</h2>
              <p>Tracking Process: {{ selectedBatch.product }}</p>
            </div>
            <div class="header-actions-panel">
               <button class="btn-icon" title="Return to Previous" [disabled]="selectedBatch.currentStageId === 0" (click)="prevStage()">
                <svg class="icon-svg" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg>
              </button>
              <button class="btn btn-primary" [disabled]="selectedBatch.currentStageId === 3" (click)="nextStage()">
                <span>Advance Stage</span>
                <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white; width: 16px;"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </button>
            </div>
          </div>

          <!-- Main Stepper UI -->
          <div class="stepper-ui">
            <div class="step-link" *ngFor="let stage of stages; let i = index" 
                 [class.active]="selectedBatch.currentStageId === i" 
                 [class.completed]="selectedBatch.currentStageId > i">
              <div class="step-marker">
                <div class="node" [innerHTML]="sanitize(stage.icon)"></div>
                <div class="connector" *ngIf="i < stages.length - 1"></div>
              </div>
              <div class="step-text">
                <span class="step-label">{{ stage.label }}</span>
                <span class="step-desc">{{ stage.description }}</span>
              </div>
            </div>
          </div>

          <!-- Stage Details & Logs -->
          <div class="stage-content-section">
            <div class="details-card">
              <h3>Current Stage Intelligence</h3>
              <div class="status-summary">
                <div class="summary-item">
                  <span class="label">Time in Stage</span>
                  <span class="value">02h 45m</span>
                </div>
                <div class="summary-item">
                  <span class="label">Primary Operator</span>
                  <span class="value">Automatic Systems</span>
                </div>
                <div class="summary-item">
                  <span class="label">Expected Exit</span>
                  <span class="value text-primary">T + 15 mins</span>
                </div>
              </div>
            </div>

            <div class="logs-panel">
              <h3>Workflow Audit Trail</h3>
              <div class="audit-timeline">
                <div class="audit-item" *ngFor="let log of selectedBatch.logs">
                  <div class="audit-node"></div>
                  <div class="audit-info">
                    <div class="audit-header">
                      <span class="log-stage">{{ log.stage }}</span>
                      <span class="log-time">{{ log.timestamp }}</span>
                    </div>
                    <p class="log-note">{{ log.note }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Initiate Batch Modal -->
      <div class="modal-backdrop" *ngIf="showInitiateModal" (click)="closeInitiateModal()">
        <div class="modal-card animate-slide-up" (click)="$event.stopPropagation()">
            <div class="modal-header">
                <h3>Process Batch Initiation</h3>
                <button class="btn-close" (click)="closeInitiateModal()">&times;</button>
            </div>
            <div class="modal-body">
                <form class="entry-form">
                    <div class="input-field">
                        <label>Target Product</label>
                        <input type="text" [(ngModel)]="newBatch.product" name="product" placeholder="Enter industrial asset name...">
                    </div>
                    <div class="form-row">
                        <div class="input-field">
                            <label>Execution Priority</label>
                            <select [(ngModel)]="newBatch.priority" name="priority">
                                <option value="High">High Priority</option>
                                <option value="Medium">Medium Priority</option>
                                <option value="Low">Low Priority</option>
                            </select>
                        </div>
                        <div class="input-field">
                            <label>Initiation Time</label>
                            <input type="text" [value]="getFormattedTime()" readonly class="readonly-input">
                        </div>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" (click)="closeInitiateModal()">Cancel Initiation</button>
                <button class="btn btn-primary" (click)="saveBatch()" [disabled]="!newBatch.product">
                    <span>Initiate Workflow</span>
                    <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white; width: 16px;"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </button>
            </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .workflow-container { display: flex; flex-direction: column; gap: 32px; }

    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
      .header-actions { display: flex; gap: 12px; }
    }

    /* Main Layout */
    .main-layout { display: grid; grid-template-columns: 340px 1fr; gap: 32px; align-items: stretch; min-height: 700px; }

    /* Batch List Panel */
    .batch-list-panel {
      display: flex; flex-direction: column; gap: 24px;
      .panel-header { display: flex; flex-direction: column; gap: 4px; h3 { font-size: 18px; font-weight: 800; color: var(--text-main); } .count { font-size: 13px; font-weight: 600; color: var(--text-muted); } }
    }

    .batch-grid { display: flex; flex-direction: column; gap: 16px; }
    .batch-card {
      padding: 20px; cursor: pointer; transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1); border: 1px solid var(--border);
      &:hover { border-color: var(--primary-light); transform: translateX(4px); }
      &.active { border-color: var(--primary); background: #f8fafc; box-shadow: var(--shadow-premium); }

      .batch-header {
        display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;
        .batch-id { font-family: 'JetBrains Mono', monospace; font-weight: 800; font-size: 13px; color: var(--text-muted); }
        .priority-tag {
          font-size: 9px; font-weight: 800; text-transform: uppercase; padding: 2px 8px; border-radius: 6px;
          &.high { background: #fee2e2; color: #b91c1c; }
          &.medium { background: #fef3c7; color: #b45309; }
          &.low { background: #f1f5f9; color: #475569; }
        }
      }

      .batch-info {
        display: flex; flex-direction: column; gap: 4px; margin-bottom: 16px;
        .product-name { font-weight: 800; color: var(--text-main); font-size: 15px; }
        .start-time { font-size: 11px; font-weight: 600; color: var(--text-muted); }
      }

      .compact-stepper {
        display: flex; gap: 8px;
        .step-dot { 
          width: 8px; height: 8px; border-radius: 50%; background: #e2e8f0; border: 1px solid #cbd5e1;
          &.completed { background: var(--primary); border-color: var(--primary-light); }
          &.current { background: var(--primary); border-color: var(--primary); box-shadow: 0 0 0 2px #fff, 0 0 0 4px var(--primary-transparent); }
        }
      }
    }

    /* Workflow Detail Panel */
    .workflow-panel {
      padding: 0; display: flex; flex-direction: column; overflow: hidden;
      .panel-header-main {
         padding: 32px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;
         h2 { font-size: 22px; font-weight: 800; color: var(--text-main); letter-spacing: -0.5px; }
         p { color: var(--text-muted); font-size: 14px; font-weight: 600; margin-top: 4px; }
         .header-actions-panel { display: flex; gap: 12px; }
      }
    }

    /* Stepper UI */
    .stepper-ui {
      padding: 40px 32px; display: flex; justify-content: space-between; background: #fafbfc; border-bottom: 1px solid var(--border);
    }
    .step-link {
      flex: 1; display: flex; flex-direction: column; align-items: center; gap: 16px; position: relative;
      .step-marker {
        width: 100%; display: flex; align-items: center; justify-content: center; position: relative;
        .node {
          width: 48px; height: 48px; border-radius: 14px; background: #fff; border: 2px solid var(--border-strong);
          display: flex; align-items: center; justify-content: center; z-index: 2; color: var(--text-muted); transition: 0.3s;
          ::ng-deep svg { width: 22px; height: 22px; }
        }
        .connector { position: absolute; left: 50%; top: 50%; transform: translateY(-50%); width: 100%; height: 3px; background: #f1f5f9; z-index: 1; }
      }
      .step-text {
        display: flex; flex-direction: column; align-items: center; text-align: center;
        .step-label { font-size: 13px; font-weight: 800; color: var(--text-muted); margin-bottom: 2px; }
        .step-desc { font-size: 10px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
      }

      &.completed {
        .node { background: var(--primary); border-color: var(--primary-light); color: #fff; box-shadow: 0 4px 12px var(--primary-transparent); }
        .connector { background: var(--primary-light); }
        .step-label { color: var(--text-main); }
      }
      &.active {
        .node { border-color: var(--primary); color: var(--primary); box-shadow: 0 0 0 5px var(--primary-transparent); }
        .step-label { color: var(--primary); font-weight: 900; }
      }
    }

    /* Stage Content */
    .stage-content-section {
      padding: 32px; display: grid; grid-template-columns: 320px 1fr; gap: 32px; flex: 1;
      h3 { font-size: 14px; font-weight: 800; color: var(--text-main); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 24px; }
    }

    .details-card {
        padding: 24px; background: #fafbfc; border: 1px solid var(--border-strong); border-radius: 16px; align-self: start;
        .status-summary {
            display: flex; flex-direction: column; gap: 20px;
            .summary-item {
                display: flex; justify-content: space-between;
                .label { font-size: 12px; font-weight: 700; color: var(--text-muted); }
                .value { font-size: 13px; font-weight: 800; color: var(--text-sidebar); }
            }
        }
    }

    .audit-timeline {
        display: flex; flex-direction: column; gap: 24px;
    }
    .audit-item {
        display: flex; gap: 16px; position: relative;
        .audit-node { width: 12px; height: 12px; border-radius: 50%; background: #e2e8f0; border: 2px solid #fff; box-shadow: 0 0 0 1px #cbd5e1; flex-shrink: 0; margin-top: 4px; z-index: 1; }
        &::after { content: ''; position: absolute; left: 5px; top: 16px; bottom: -24px; width: 2px; background: #f1f5f9; }
        &:last-child::after { display: none; }
        
        .audit-info {
            display: flex; flex-direction: column; gap: 4px;
            .audit-header {
                display: flex; align-items: center; gap: 12px;
                .log-stage { font-size: 13px; font-weight: 800; color: var(--text-main); }
                .log-time { font-size: 11px; font-weight: 600; color: var(--text-muted); }
            }
            .log-note { font-size: 13px; color: var(--text-muted); line-height: 1.5; font-weight: 500; }
        }
    }

    .btn-icon {
      width: 40px; height: 40px; border-radius: 10px; border: 1px solid var(--border-strong); background: #fff; cursor: pointer; color: var(--text-muted);
      display: flex; align-items: center; justify-content: center; transition: 0.2s;
      &:hover:not(:disabled) { border-color: var(--primary); color: var(--primary); background: var(--primary-transparent); }
      &:disabled { opacity: 0.5; cursor: not-allowed; }
      .icon-svg { width: 20px; }
    }
  `]
})
export class WorkflowManagementComponent implements OnInit {
  constructor(private sanitizer: DomSanitizer) { }

  sanitize(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  stages: WorkflowStage[] = [
    { id: 0, label: 'Production Order', description: 'Batch Initiation', icon: '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>' },
    { id: 1, label: 'Quality Inspection', description: 'Precision Audit', icon: '<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>' },
    { id: 2, label: 'Warehouse Storage', description: 'Inventory In-take', icon: '<svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>' },
    { id: 3, label: 'Dispatch', description: 'Logistics Release', icon: '<svg viewBox="0 0 24 24"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>' }
  ];

  batches: ProductionBatch[] = [
    {
      id: 'BCH-2024-001',
      product: 'Lithium Core Battery Mod-S',
      currentStageId: 1,
      startTime: 'Today, 08:00 AM',
      priority: 'High',
      logs: [
        { stage: 'Production Order', timestamp: '08:00 AM', note: 'Batch successfully initiated with full material availability.' },
        { stage: 'Quality Inspection', timestamp: '10:30 AM', note: 'Precision sensing active. Standard deviation check in progress.' }
      ]
    },
    {
      id: 'BCH-2024-002',
      product: 'Precision Valve Housing v4',
      currentStageId: 2,
      startTime: 'Today, 09:15 AM',
      priority: 'Medium',
      logs: [
        { stage: 'Production Order', timestamp: '09:15 AM', note: 'Primary milling completed.' },
        { stage: 'Quality Inspection', timestamp: '11:00 AM', note: 'Passed all safety and durability metrics.' },
        { stage: 'Warehouse Storage', timestamp: '12:30 PM', note: 'Assigned to Bin A1-Z42 for consolidation.' }
      ]
    },
    {
      id: 'BCH-2024-003', product: 'Control Module PCB', currentStageId: 0, startTime: 'Today, 11:45 AM', priority: 'Low', logs: [
        { stage: 'Production Order', timestamp: '11:45 AM', note: 'SMT line initialization complete.' }
      ]
    }
  ];

  selectedBatch: ProductionBatch | null = null;
  showInitiateModal = false;
  newBatch: any = this.getEmptyBatch();

  ngOnInit() {
    this.selectedBatch = this.batches[0];
  }

  getEmptyBatch() {
    return {
      product: '',
      priority: 'Medium'
    };
  }

  getFormattedTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  selectBatch(batch: ProductionBatch) {
    this.selectedBatch = batch;
  }

  nextStage() {
    if (this.selectedBatch && this.selectedBatch.currentStageId < this.stages.length - 1) {
      this.selectedBatch.currentStageId++;
      const nextStage = this.stages[this.selectedBatch.currentStageId];
      this.selectedBatch.logs.unshift({
        stage: nextStage.label,
        timestamp: this.getFormattedTime(),
        note: `Batch successfully transitioned to ${nextStage.label}.`
      });
    }
  }

  prevStage() {
    if (this.selectedBatch && this.selectedBatch.currentStageId > 0) {
      this.selectedBatch.currentStageId--;
      const prevStage = this.stages[this.selectedBatch.currentStageId];
      this.selectedBatch.logs.unshift({
        stage: prevStage.label,
        timestamp: this.getFormattedTime(),
        note: `Manual rollback to ${prevStage.label} initiated for rework.`
      });
    }
  }

  onRefresh() {
    alert('Synchronizing workflow engine with real-time shop floor sensors...');
  }

  createNewBatch() {
    this.newBatch = this.getEmptyBatch();
    this.showInitiateModal = true;
  }

  closeInitiateModal() {
    this.showInitiateModal = false;
  }

  saveBatch() {
    const batchId = 'BCH-2024-' + (Math.floor(Math.random() * 900) + 100);
    const initiatedBatch: ProductionBatch = {
      id: batchId,
      product: this.newBatch.product,
      currentStageId: 0,
      startTime: 'Today, ' + this.getFormattedTime(),
      priority: this.newBatch.priority,
      logs: [
        { stage: 'Production Order', timestamp: this.getFormattedTime(), note: 'Batch successfully initiated with full material availability.' }
      ]
    };

    this.batches.unshift(initiatedBatch);
    this.selectedBatch = initiatedBatch;
    this.closeInitiateModal();
  }
}
