import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface Shipment {
  id: string;
  truckNumber: string;
  driver: string;
  destination: string;
  dispatchTime: string;
  status: 'Ready' | 'Dispatched' | 'In Transit' | 'Delivered';
  progress: number; // 0-100
}

@Component({
  selector: 'app-dispatch-logistics',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="logistics-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Dispatch & Logistics</h1>
          <p>Fleet orchestration and real-time delivery lifecycle management</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" (click)="onRefresh()">
            <svg class="icon-svg" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
            <span>Sync Fleet</span>
          </button>
          <button class="btn btn-primary" (click)="openDispatchModal()">
            <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white;"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
            <span>New Dispatch</span>
          </button>
        </div>
      </header>

      <!-- Active Tracking Cards -->
      <section class="tracking-grid">
        <div class="card tracking-card" *ngFor="let shipment of activeShipments" (click)="selectShipment(shipment)" [class.selected]="selectedShipment?.id === shipment.id">
          <div class="tracking-header">
            <span class="shipment-id">#{{ shipment.id }}</span>
            <span class="status-badge" [ngClass]="shipment.status.toLowerCase().replace(' ', '-')">{{ shipment.status }}</span>
          </div>
          <div class="tracking-body">
            <div class="route-info">
              <div class="loc central">
                <span class="label">Origin</span>
                <span class="val">SmartFactory Hub</span>
              </div>
              <div class="arrow-path">
                <div class="dot active"></div>
                <div class="line"></div>
                <div class="dot" [class.active]="shipment.progress > 50"></div>
              </div>
              <div class="loc destination">
                <span class="label">Destination</span>
                <span class="val text-truncate">{{ shipment.destination }}</span>
              </div>
            </div>
            <div class="carrier-details">
              <div class="detail">
                <span class="label">Truck</span>
                <span class="val">{{ shipment.truckNumber }}</span>
              </div>
              <div class="detail">
                <span class="label">Driver</span>
                <span class="val">{{ shipment.driver }}</span>
              </div>
            </div>
          </div>
          <div class="tracking-footer">
            <div class="progress-info">
                <span class="label">Journey Progress</span>
                <span class="pct">{{ shipment.progress }}%</span>
            </div>
            <div class="progress-bar-bg">
              <div class="progress-fill" [style.width.%]="shipment.progress"></div>
            </div>
          </div>
        </div>
      </section>

      <!-- Detailed Timeline & List -->
      <div class="main-layout">
        <div class="card table-container">
          <div class="table-tools">
            <div class="search-box">
              <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input type="text" [(ngModel)]="searchQuery" (input)="applyFilters()" placeholder="Filter by ID, Driver, or Destination...">
            </div>
          </div>
          <div class="table-wrapper">
            <table class="logistics-table">
              <thead>
                <tr>
                  <th>Shipment ID</th>
                  <th>Carrier Details</th>
                  <th>Driver</th>
                  <th>Destination</th>
                  <th>ETA / Dispatch</th>
                  <th>Workflow</th>
                  <th class="text-right">Manage</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let s of filteredShipments" (click)="selectShipment(s)" [class.active-row]="selectedShipment?.id === s.id">
                  <td class="col-id">{{ s.id }}</td>
                  <td class="col-truck">
                    <div class="truck-cell">
                      <svg class="icon-svg" viewBox="0 0 24 24"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon></svg>
                      <span>{{ s.truckNumber }}</span>
                    </div>
                  </td>
                  <td class="col-driver">
                    <div class="driver-chip">
                      <div class="avatar">{{ s.driver.charAt(0) }}</div>
                      <span>{{ s.driver }}</span>
                    </div>
                  </td>
                  <td class="col-dest">{{ s.destination }}</td>
                  <td class="col-time">{{ s.dispatchTime }}</td>
                  <td class="col-status">
                    <span class="status-pill" [ngClass]="s.status.toLowerCase().replace(' ', '-')">
                      {{ s.status }}
                    </span>
                  </td>
                  <td class="col-actions text-right">
                    <button class="btn-icon" (click)="viewTracking(s); $event.stopPropagation()">
                      <svg class="icon-svg" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Tracking Timeline Panel -->
        <div class="card timeline-panel" *ngIf="selectedShipment">
          <div class="panel-header">
            <h3>Tracking Timeline</h3>
            <span class="id-ref">Audit #{{ selectedShipment.id }}</span>
          </div>
          <div class="timeline">
            <div class="timeline-item" [class.completed]="selectedShipment.progress >= 25">
              <div class="node-box"><div class="node"></div></div>
              <div class="content">
                <span class="title">Ready for Dispatch</span>
                <span class="time">08:30 AM</span>
              </div>
            </div>
            <div class="timeline-item" [class.completed]="selectedShipment.progress >= 50">
              <div class="node-box"><div class="node"></div></div>
              <div class="content">
                <span class="title">Vehicle Dispatched</span>
                <span class="time">09:15 AM</span>
              </div>
            </div>
            <div class="timeline-item" [class.completed]="selectedShipment.progress >= 75">
              <div class="node-box"><div class="node"></div></div>
              <div class="content">
                <span class="title">In Transit</span>
                <span class="time">Scanning checkpoint</span>
              </div>
            </div>
            <div class="timeline-item" [class.completed]="selectedShipment.progress === 100">
              <div class="node-box"><div class="node"></div></div>
              <div class="content">
                <span class="title">Delivered</span>
                <span class="time">Awaiting confirmation</span>
              </div>
            </div>
          </div>
          <div class="panel-action">
             <button class="btn btn-primary btn-full" (click)="updateStatus()">Update Status</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .logistics-container { display: flex; flex-direction: column; gap: 32px; }

    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
      .header-actions { display: flex; gap: 12px; }
    }

    /* Tracking Grid */
    .tracking-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 24px;
    }
    .tracking-card {
      padding: 24px; cursor: pointer; transition: 0.3s;
      &:hover { transform: translateY(-4px); border-color: var(--primary-light); }
      &.selected { border-color: var(--primary); background: #f8fafc; box-shadow: var(--shadow-premium); }
      
      .tracking-header {
        display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;
        .shipment-id { font-family: 'JetBrains Mono', monospace; font-weight: 800; color: var(--text-muted); font-size: 13px; }
        .status-badge {
          padding: 4px 10px; border-radius: 8px; font-size: 10px; font-weight: 800; text-transform: uppercase;
          &.ready { background: #f1f5f9; color: #475569; }
          &.dispatched { background: #e0f2fe; color: #0369a1; }
          &.in-transit { background: #fef3c7; color: #b45309; }
          &.delivered { background: #dcfce7; color: #15803d; }
        }
      }

      .route-info {
        display: flex; align-items: center; gap: 16px; margin-bottom: 20px;
        .loc {
            flex: 1; display: flex; flex-direction: column; gap: 4px;
            .label { font-size: 10px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; }
            .val { font-size: 14px; font-weight: 700; color: var(--text-main); }
        }
        .arrow-path {
          flex: 0.5; display: flex; align-items: center; gap: 4px; border-bottom: 2px dashed #e2e8f0; position: relative; padding-bottom: 12px;
          .dot { width: 8px; height: 8px; background: #e2e8f0; border-radius: 50%; &.active { background: var(--primary); box-shadow: 0 0 10px var(--primary-light); } }
        }
      }

      .carrier-details {
          display: flex; gap: 24px; margin-bottom: 20px;
          .detail {
              display: flex; flex-direction: column; gap: 2px;
              .label { font-size: 10px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; }
              .val { font-size: 13px; font-weight: 700; color: var(--text-sidebar); }
          }
      }

      .tracking-footer {
          .progress-info { display: flex; justify-content: space-between; font-size: 11px; font-weight: 800; margin-bottom: 8px; .label { color: var(--text-muted); } .pct { color: var(--primary); } }
          .progress-bar-bg { height: 6px; background: #f1f5f9; border-radius: 3px; overflow: hidden; .progress-fill { height: 100%; background: var(--primary); border-radius: 3px; transition: 1s ease-out; } }
      }
    }

    /* Main Layout */
    .main-layout { 
      display: grid; grid-template-columns: 1fr 380px; gap: 24px; align-items: start; 
      min-height: 600px;
    }
    .table-container { padding: 0; overflow: hidden; display: flex; flex-direction: column; align-self: stretch; }
    .table-tools { padding: 24px 30px; border-bottom: 1px solid var(--border); background: #fafbfc; }
    .search-box {
      display: flex; align-items: center; gap: 12px; padding: 12px 18px; background: #fff; border: 1px solid var(--border-strong); border-radius: 12px; width: 400px;
      .icon-svg { width: 18px; color: var(--text-muted); }
      input { background: none; border: none; outline: none; width: 100%; font-family: inherit; font-size: 14.5px; font-weight: 500; }
    }

    .table-wrapper { flex: 1; overflow-y: auto; }
    .logistics-table {
      width: 100%; border-collapse: collapse;
      th { padding: 20px 30px; background: #fafbfc; border-bottom: 1px solid var(--border-strong); text-align: left; font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.8px; position: sticky; top: 0; z-index: 10; }
      td { padding: 22px 30px; border-bottom: 1px solid var(--border); font-size: 14px; cursor: pointer; transition: 0.2s; }
      tr:last-child td { border-bottom: none; }
      tr.active-row td { background: #f0f7ff; }
      tr.active-row .col-id { color: var(--primary); }
      
      .col-id { font-family: 'JetBrains Mono', monospace; font-weight: 700; color: var(--text-muted); transition: 0.2s; }
      .truck-cell { display: flex; align-items: center; gap: 12px; font-weight: 700; .icon-svg { width: 18px; color: var(--primary); } }
      
      .driver-chip {
        display: inline-flex; align-items: center; gap: 10px; padding: 6px 14px 6px 8px; background: #f1f5f9; border-radius: 20px; font-weight: 700; font-size: 12.5px;
        .avatar { width: 24px; height: 24px; background: var(--primary); color: #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; }
      }

      .status-pill {
        display: inline-flex; padding: 5px 12px; border-radius: 20px; font-size: 11px; font-weight: 800; text-transform: uppercase;
        &.ready { background: #f1f5f9; color: #475569; }
        &.dispatched { background: #e0f2fe; color: #0369a1; }
        &.in-transit { background: #fef3c7; color: #b45309; }
        &.delivered { background: #dcfce7; color: #15803d; }
      }

      .col-time { font-weight: 600; color: var(--text-muted); font-size: 13px; }
      .btn-icon { width: 36px; height: 36px; border-radius: 10px; border: 1px solid var(--border-strong); background: #fff; cursor: pointer; color: var(--text-muted); &:hover { color: var(--primary); border-color: var(--primary); background: var(--primary-transparent); } .icon-svg { width: 18px; } }
    }

    /* Timeline Panel */
    .timeline-panel {
      padding: 0; display: flex; flex-direction: column; align-self: stretch; position: sticky; top: 100px;
      .panel-header { padding: 30px; border-bottom: 1px solid var(--border); background: #fafbfc; h3 { font-size: 18px; font-weight: 800; color: var(--text-main); } .id-ref { font-size: 12px; font-weight: 700; color: var(--text-muted); margin-top: 4px; display: block; } }
      .timeline { padding: 35px 30px; display: flex; flex-direction: column; gap: 32px; flex: 1; }
      .timeline-item {
        display: flex; gap: 20px; position: relative;
        .node-box { width: 24px; display: flex; justify-content: center; position: relative; }
        .node { width: 14px; height: 14px; border-radius: 50%; background: #fff; border: 3px solid #e2e8f0; z-index: 2; transition: 0.3s; }
        &::after { content: ''; position: absolute; left: 11px; top: 20px; bottom: -32px; width: 2px; background: #f1f5f9; transition: 0.3s; }
        &:last-child::after { display: none; }
        
        &.completed { 
          .node { background: var(--primary); border-color: var(--primary-light); box-shadow: 0 0 0 4px var(--primary-transparent); } 
          &::after { background: var(--primary-light); }
          .content .title { color: var(--text-main); font-weight: 800; } 
        }
        .content { display: flex; flex-direction: column; gap: 4px; .title { font-size: 15px; font-weight: 700; color: var(--text-muted); transition: 0.3s; } .time { font-size: 12px; font-weight: 600; color: var(--text-muted); } }
      }
      .panel-action { padding: 30px; border-top: 1px solid var(--border); background: #fafbfc; .btn-full { width: 100%; padding: 14px; font-size: 14.5px; } }
    }

    .btn-full { width: 100%; display: flex; justify-content: center; padding: 12px; font-weight: 700; }
  `]
})
export class DispatchLogisticsComponent implements OnInit {
  constructor(private sanitizer: DomSanitizer) { }

  sanitize(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  shipments: Shipment[] = [
    { id: 'SH-8821', truckNumber: 'MH 12 AB 4567', driver: 'Vikram Singh', destination: 'Mumbai Distribution Hub', dispatchTime: 'Today, 09:15 AM', status: 'In Transit', progress: 65 },
    { id: 'SH-8822', truckNumber: 'DL 01 XY 7890', driver: 'Rahul Sharma', destination: 'Northern Industrial Park, Delhi', dispatchTime: 'Today, 10:30 AM', status: 'Dispatched', progress: 30 },
    { id: 'SH-8823', truckNumber: 'KA 03 MN 1234', driver: 'Amit Patel', destination: 'South Logistics Center, BLR', dispatchTime: 'Yesterday, 04:00 PM', status: 'Delivered', progress: 100 },
    { id: 'SH-8824', truckNumber: 'HR 55 PT 5678', driver: 'Sandeep Yadav', destination: 'State Warehouse, Pune', dispatchTime: 'TBD', status: 'Ready', progress: 0 },
    { id: 'SH-8825', truckNumber: 'GJ 05 QW 3456', driver: 'Rajesh Kumar', destination: 'Western Port Terminal', dispatchTime: 'Today, 08:00 AM', status: 'In Transit', progress: 85 }
  ];

  filteredShipments: Shipment[] = [];
  activeShipments: Shipment[] = [];
  selectedShipment: Shipment | null = null;
  searchQuery: string = '';

  ngOnInit() {
    this.applyFilters();
    this.activeShipments = this.shipments.filter(s => s.status !== 'Delivered').slice(0, 3);
    this.selectedShipment = this.shipments[0];
  }

  applyFilters() {
    this.filteredShipments = this.shipments.filter(s => {
      return s.id.includes(this.searchQuery) ||
        s.driver.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        s.destination.toLowerCase().includes(this.searchQuery.toLowerCase());
    });
  }

  selectShipment(shipment: Shipment) {
    this.selectedShipment = shipment;
  }

  onRefresh() {
    alert('Synchronizing global fleet telemetry and GPS status...');
  }

  openDispatchModal() {
    alert('Initializing new shipment dispatch wizard...');
  }

  viewTracking(s: Shipment) {
    this.selectedShipment = s;
  }

  updateStatus() {
    if (this.selectedShipment) {
      alert(`Updating status workflow for shipment ${this.selectedShipment.id}...`);
    }
  }
}
