import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface WarehouseStock {
    id: string;
    location: {
        aisle: string;
        bin: string;
        zone: 'Cold Storage' | 'Dry Storage' | 'Hazardous' | 'General';
    };
    item: string;
    quantity: number;
    unit: string;
    lastUpdated: string;
    occupancy: number; // Percentage
}

@Component({
    selector: 'app-warehouse-management',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="warehouse-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Warehouse Management</h1>
          <p>Real-time storage optimization and high-precision location tracking</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" (click)="onExport()">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            <span>Manifest</span>
          </button>
          <button class="btn btn-primary" (click)="openTransferModal()">
            <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white;"><polyline points="16 3 21 3 21 8"></polyline><line x1="10" y1="14" x2="21" y2="3"></line><polyline points="7 21 2 21 2 16"></polyline><line x1="14" y1="10" x2="2" y2="21"></line></svg>
            <span>Stock Transfer</span>
          </button>
        </div>
      </header>

      <!-- Zone Overview -->
      <section class="zone-grid">
        <div class="card zone-card" *ngFor="let zone of zoneStats">
          <div class="zone-info">
            <div class="zone-header">
              <span class="zone-name">{{ zone.name }}</span>
              <span class="occupancy-tag" [ngClass]="getOccupancyClass(zone.usage)">
                {{ zone.usage }}% Capacity
              </span>
            </div>
            <div class="progress-bar-container">
              <div class="progress-bar" [style.width.%]="zone.usage" [ngClass]="getOccupancyClass(zone.usage)"></div>
            </div>
          </div>
          <div class="zone-meta">
            <div class="meta-item">
              <span class="meta-label">Total SKUs</span>
              <span class="meta-value">{{ zone.skus }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Active Bins</span>
              <span class="meta-value">{{ zone.bins }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Inventory Table -->
      <div class="card table-card">
        <div class="table-tools">
          <div class="search-input">
            <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input type="text" [(ngModel)]="searchQuery" (input)="applyFilters()" placeholder="Search by Warehouse ID, Item, or Aisle...">
          </div>
          <div class="filter-group">
            <label>Zone Filter:</label>
            <select [(ngModel)]="zoneFilter" (change)="applyFilters()" class="premium-select">
              <option value="All">All Storage Zones</option>
              <option value="Cold Storage">Cold Storage</option>
              <option value="Dry Storage">Dry Storage</option>
              <option value="Hazardous">Hazardous</option>
              <option value="General">General</option>
            </select>
          </div>
        </div>

        <div class="table-wrapper">
          <table class="inventory-table">
            <thead>
              <tr>
                <th>WHID</th>
                <th>Precise Location</th>
                <th>Storage Zone</th>
                <th>Stored Item</th>
                <th>Quantity</th>
                <th>Last Updated</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of filteredStock">
                <td class="col-id">{{ item.id }}</td>
                <td class="col-loc">
                  <div class="location-badge">
                    <span class="aisle">Aisle {{ item.location.aisle }}</span>
                    <span class="separator">/</span>
                    <span class="bin">Bin {{ item.location.bin }}</span>
                  </div>
                </td>
                <td class="col-zone">
                  <span class="zone-pill" [ngClass]="item.location.zone.toLowerCase().replace(' ', '-')">
                    {{ item.location.zone }}
                  </span>
                </td>
                <td class="col-item">
                  <div class="item-cell">
                    <span class="item-name">{{ item.item }}</span>
                    <span class="item-sub">Industrial Class Asset</span>
                  </div>
                </td>
                <td class="col-qty">
                  <div class="qty-display">
                    <span class="val">{{ item.quantity }}</span>
                    <span class="unit">{{ item.unit }}</span>
                  </div>
                </td>
                <td class="col-updated">{{ item.lastUpdated }}</td>
                <td class="col-actions text-right">
                  <button class="btn-action" (click)="viewDetails(item)" title="Location Map">
                    <svg class="icon-svg" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  </button>
                  <button class="btn-action" (click)="editStock(item)" title="Update Audit">
                    <svg class="icon-svg" viewBox="0 0 24 24"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .warehouse-container { display: flex; flex-direction: column; gap: 32px; }

    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
      .header-actions { display: flex; gap: 12px; }
    }

    /* Zone Grid */
    .zone-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px;
    }
    .zone-card {
      padding: 24px; display: flex; flex-direction: column; gap: 20px;
      .zone-header {
        display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;
        .zone-name { font-size: 16px; font-weight: 800; color: var(--text-main); }
        .occupancy-tag {
          font-size: 10px; font-weight: 800; padding: 4px 10px; border-radius: 12px; text-transform: uppercase;
          &.low { background: #dcfce7; color: #15803d; }
          &.medium { background: #fef3c7; color: #b45309; }
          &.high { background: #fee2e2; color: #b91c1c; }
        }
      }
      .progress-bar-container {
        height: 8px; background: #f1f5f9; border-radius: 4px; overflow: hidden;
        .progress-bar {
          height: 100%; transition: 0.6s cubic-bezier(0.4, 0, 0.2, 1);
          &.low { background: #22c55e; }
          &.medium { background: #f59e0b; }
          &.high { background: #ef4444; }
        }
      }
      .zone-meta {
        display: flex; gap: 24px; border-top: 1px solid var(--border); padding-top: 16px;
        .meta-item {
          display: flex; flex-direction: column; gap: 2px;
          .meta-label { font-size: 10px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
          .meta-value { font-size: 18px; font-weight: 800; color: var(--text-main); }
        }
      }
    }

    /* Table & Tools */
    .table-card { padding: 0; overflow: hidden; }
    .table-tools {
      padding: 24px 30px; border-bottom: 1px solid var(--border);
      display: flex; justify-content: space-between; align-items: center; gap: 24px;
    }
    .search-input {
      flex: 1; display: flex; align-items: center; gap: 12px; padding: 12px 20px;
      background: #fafbfc; border: 1px solid var(--border-strong); border-radius: 12px;
      .icon-svg { width: 18px; height: 18px; color: var(--text-muted); }
      input { background: none; border: none; outline: none; width: 100%; font-family: inherit; font-size: 14.5px; font-weight: 500; }
    }
    .premium-select {
        padding: 12px 18px; border-radius: 12px; border: 1px solid var(--border-strong);
        background: #fff; font-family: inherit; font-size: 14px; font-weight: 700; cursor: pointer; color: var(--text-sidebar);
    }

    .inventory-table {
      width: 100%; border-collapse: collapse;
      th { padding: 18px 30px; background: #fafbfc; border-bottom: 1px solid var(--border-strong); text-align: left; font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.8px; }
      td { padding: 22px 30px; border-bottom: 1px solid var(--border); font-size: 14px; vertical-align: middle; }
      tr:last-child td { border-bottom: none; }
      tr:hover td { background: #fcfdfe; }

      .col-id { font-family: 'JetBrains Mono', monospace; font-weight: 700; color: var(--text-muted); font-size: 12px; }
      
      .location-badge {
        display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; background: #f8fafc; border: 1px solid var(--border-strong); border-radius: 10px; font-weight: 700; font-size: 12.5px; color: var(--text-main);
        .separator { color: var(--border-strong); }
        .aisle { color: var(--primary); }
      }

      .zone-pill {
        display: inline-flex; padding: 5px 12px; border-radius: 20px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.3px;
        &.cold-storage { background: #e0f2fe; color: #0369a1; }
        &.dry-storage { background: #f1f5f9; color: #475569; }
        &.hazardous { background: #fee2e2; color: #b91c1c; }
        &.general { background: #f0fdf4; color: #15803d; }
      }

      .item-cell { display: flex; flex-direction: column; gap: 2px; }
      .item-name { font-weight: 700; color: var(--text-main); font-size: 14.5px; }
      .item-sub { font-size: 11px; color: var(--text-muted); }

      .qty-display {
        display: flex; align-items: baseline; gap: 4px;
        .val { font-size: 17px; font-weight: 800; color: var(--text-sidebar); }
        .unit { font-size: 11px; font-weight: 700; color: var(--text-muted); }
      }

      .col-updated { font-weight: 600; color: var(--text-muted); font-size: 13px; }

      .btn-action {
        width: 34px; height: 34px; border-radius: 8px; border: 1px solid var(--border-strong); background: #fff; cursor: pointer; color: var(--text-muted); gap: 8px; transition: 0.2s;
        margin-left: 6px;
        &:hover { color: var(--primary); border-color: var(--primary-light); background: #f8fafc; }
        .icon-svg { width: 17px; height: 17px; }
      }
    }
  `]
})
export class WarehouseManagementComponent implements OnInit {
    constructor(private sanitizer: DomSanitizer) { }

    sanitize(html: string): SafeHtml {
        return this.sanitizer.bypassSecurityTrustHtml(html);
    }

    stock: WarehouseStock[] = [
        { id: 'WH-001', location: { aisle: 'A01', bin: 'B12', zone: 'Dry Storage' }, item: 'Lithium Cells', quantity: 2400, unit: 'Units', lastUpdated: 'Today, 10:20 AM', occupancy: 42 },
        { id: 'WH-002', location: { aisle: 'C04', bin: 'D08', zone: 'Cold Storage' }, item: 'Precision Sensors', quantity: 450, unit: 'Units', lastUpdated: 'Today, 09:15 AM', occupancy: 78 },
        { id: 'WH-003', location: { aisle: 'H01', bin: 'X99', zone: 'Hazardous' }, item: 'Solvent Alpha', quantity: 120, unit: 'Liters', lastUpdated: 'Yesterday, 04:30 PM', occupancy: 15 },
        { id: 'WH-004', location: { aisle: 'G12', bin: 'G04', zone: 'General' }, item: 'Packaging Rolls', quantity: 85, unit: 'Meters', lastUpdated: 'Today, 11:45 AM', occupancy: 92 },
        { id: 'WH-005', location: { aisle: 'A03', bin: 'B10', zone: 'Dry Storage' }, item: 'Steel Frames', quantity: 500, unit: 'Kg', lastUpdated: 'Yesterday, 11:00 AM', occupancy: 55 }
    ];

    filteredStock: WarehouseStock[] = [];
    searchQuery: string = '';
    zoneFilter: string = 'All';

    zoneStats = [
        { name: 'Cold Storage', usage: 78, skus: 24, bins: 112 },
        { name: 'Dry Storage', usage: 55, skus: 89, bins: 450 },
        { name: 'Hazardous', usage: 15, skus: 8, bins: 40 },
        { name: 'General', usage: 92, skus: 142, bins: 820 }
    ];

    ngOnInit() {
        this.applyFilters();
    }

    getOccupancyClass(usage: number): string {
        if (usage < 30) return 'low';
        if (usage < 80) return 'medium';
        return 'high';
    }

    applyFilters() {
        this.filteredStock = this.stock.filter(s => {
            const matchesSearch = s.id.includes(this.searchQuery) ||
                s.item.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                s.location.aisle.toLowerCase().includes(this.searchQuery.toLowerCase());
            const matchesZone = this.zoneFilter === 'All' || s.location.zone === this.zoneFilter;
            return matchesSearch && matchesZone;
        });
    }

    onExport() {
        alert('Preparing warehouse inventory manifest for export...');
    }

    openTransferModal() {
        alert('Opening Stock Transfer & Optimization wizard...');
    }

    viewDetails(item: WarehouseStock) {
        alert(`Showing detailed aisle map for ${item.location.aisle} - Bin ${item.location.bin}`);
    }

    editStock(item: WarehouseStock) {
        alert(`Initiating manual audit for ${item.item} at ${item.id}`);
    }
}
