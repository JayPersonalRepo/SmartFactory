import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

type ReportType = 'Production' | 'Inventory' | 'Machines' | 'Dispatch';

interface ReportStat {
  label: string;
  value: string;
  trend: string;
  isPositive: boolean;
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="reports-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Industrial Intelligence</h1>
          <p>Analytical insights and real-time operational reporting</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" (click)="onSchedule()">
            <svg class="icon-svg" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            <span>Schedule Report</span>
          </button>
          <button class="btn btn-primary" (click)="exportReport()">
            <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            <span>Download CSV</span>
          </button>
        </div>
      </header>

      <!-- report Navigation Tabs -->
      <nav class="report-nav">
        <button *ngFor="let tab of tabs" 
                class="nav-tab" 
                [class.active]="activeTab === tab"
                (click)="switchTab(tab)">
          {{ tab }}
        </button>
      </nav>

      <!-- Executive Summary Stats -->
      <section class="stats-grid">
        <div class="card stat-card" *ngFor="let stat of activeStats">
          <div class="stat-main">
            <span class="stat-label">{{ stat.label }}</span>
            <span class="stat-value">{{ stat.value }}</span>
          </div>
          <div class="stat-trend" [class.positive]="stat.isPositive">
            <svg class="trend-icon" viewBox="0 0 24 24" *ngIf="stat.isPositive"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
            <svg class="trend-icon" viewBox="0 0 24 24" *ngIf="!stat.isPositive"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline><polyline points="17 18 23 18 23 12"></polyline></svg>
            <span>{{ stat.trend }}</span>
          </div>
        </div>
      </section>

      <!-- Main Analytics View -->
      <div class="analytics-layout">
        <div class="card chart-card">
          <div class="chart-header">
            <div class="title-meta">
               <h3>{{ activeTab }} Analytics Trend</h3>
               <span class="subtitle">Operational efficacy over time</span>
            </div>
            <div class="time-filters">
                <button class="time-btn active">Live</button>
                <button class="time-btn">7D</button>
                <button class="time-btn">30D</button>
            </div>
          </div>
          
          <div class="chart-container">
            <!-- Premium SVG Line/Area Chart -->
            <svg class="svg-chart" viewBox="0 0 800 300" preserveAspectRatio="none">
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.3" />
                  <stop offset="100%" stop-color="var(--primary)" stop-opacity="0" />
                </linearGradient>
                <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
                  <feOffset dx="0" dy="4" result="offsetblur" />
                  <feComponentTransfer><feFuncA type="linear" slope="0.3"/></feComponentTransfer>
                  <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>

              <!-- Grid Lines -->
              <line *ngFor="let y of [0, 75, 150, 225, 300]" x1="0" [attr.y1]="y" x2="800" [attr.y2]="y" class="grid-line" />

              <!-- Complex Path Calculation -->
              <path [attr.d]="getAreaPath()" fill="url(#areaGradient)" class="chart-area" />
              <path [attr.d]="getLinePath()" fill="none" class="chart-line" filter="url(#shadow)" />

              <!-- Data Points -->
              <g *ngFor="let point of chartPoints; let i = index">
                <circle [attr.cx]="point.x" [attr.cy]="point.y" r="6" class="chart-point-bg" />
                <circle [attr.cx]="point.x" [attr.cy]="point.y" r="4" class="chart-point" (mouseenter)="hoverPoint = point" (mouseleave)="hoverPoint = null" />
              </g>

              <!-- Tooltip -->
              <g *ngIf="hoverPoint" [attr.transform]="'translate(' + (hoverPoint.x - 40) + ',' + (hoverPoint.y - 45) + ')'">
                <rect width="80" height="30" rx="6" fill="var(--text-sidebar)" />
                <text x="40" y="20" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">{{ hoverPoint.label }}: {{ hoverPoint.val }}%</text>
              </g>
            </svg>

            <!-- X-Axis Labels -->
            <div class="x-axis">
              <span *ngFor="let p of chartPoints">{{ p.label }}</span>
            </div>
          </div>
        </div>

        <div class="card distribution-card">
          <div class="dist-header">
             <h3>Distribution</h3>
             <span class="subtitle">Workforce allocation</span>
          </div>
          <div class="pie-sim">
            <svg viewBox="0 0 36 36" class="circular-chart">
              <path class="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path class="circle" [attr.stroke-dasharray]="activeDistribution + ', 100'" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <text x="18" y="20.35" class="percentage">{{ activeDistribution }}%</text>
            </svg>
          </div>
          <div class="dist-legend">
            <div class="legend-item">
               <div class="legend-color primary"></div>
               <div class="legend-meta">
                  <span class="l-name">Operational</span>
                  <span class="l-val">{{ activeDistribution }}%</span>
               </div>
            </div>
            <div class="legend-item">
               <div class="legend-color grey"></div>
               <div class="legend-meta">
                  <span class="l-name">Administrative</span>
                  <span class="l-val">{{ 100 - activeDistribution }}%</span>
               </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Historical Data Table -->
      <div class="card data-card">
        <div class="panel-header">
          <div class="title-meta">
            <h3>Historical Records: {{ activeTab }}</h3>
            <span class="subtitle">Complete industrial audit trail</span>
          </div>
          <div class="search-box">
             <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
             <input type="text" placeholder="Search records...">
          </div>
        </div>
        <div class="table-scroll">
          <table class="report-table">
            <thead>
              <tr *ngIf="activeTab === 'Production'">
                <th>Production ID</th>
                <th>Product Line</th>
                <th>Target Output</th>
                <th>Actual Yield</th>
                <th>Defect Rate</th>
                <th>Status</th>
              </tr>
              <tr *ngIf="activeTab === 'Inventory'">
                <th>Material ID</th>
                <th>Category</th>
                <th>Initial Stock</th>
                <th>Closing Stock</th>
                <th>Turnover</th>
                <th>Availability</th>
              </tr>
              <tr *ngIf="activeTab === 'Machines'">
                <th>Machine ID</th>
                <th>Status</th>
                <th>OEE Score</th>
                <th>Active Hours</th>
                <th>Down Time</th>
                <th>Maintenance</th>
              </tr>
              <tr *ngIf="activeTab === 'Dispatch'">
                <th>Shipment ID</th>
                <th>Destination</th>
                <th>ETA Compliance</th>
                <th>Carrier</th>
                <th>Weight (kg)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let row of activeData">
                <td class="font-mono">{{ row.c1 }}</td>
                <td>{{ row.c2 }}</td>
                <td>{{ row.c3 }}</td>
                <td>{{ row.c4 }}</td>
                <td>{{ row.c5 }}</td>
                <td>
                  <span class="status-badge" [ngClass]="row.status.toLowerCase()">{{ row.status }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .reports-container { display: flex; flex-direction: column; gap: 32px; }

    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
      .header-actions { display: flex; gap: 12px; }
    }

    .subtitle { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-top: 4px; }

    /* Tabs */
    .report-nav {
      display: flex; gap: 8px; border-bottom: 2px solid var(--border); padding-bottom: 12px;
      .nav-tab {
        padding: 10px 24px; border: none; background: none; font-family: inherit; font-size: 14px; font-weight: 700; color: var(--text-muted); cursor: pointer; border-radius: 10px; transition: 0.2s;
        &:hover { background: #f1f5f9; color: var(--text-main); }
        &.active { background: var(--primary); color: #fff; box-shadow: 0 4px 12px var(--primary-transparent); }
      }
    }

    /* Stats Grid */
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 24px; }
    .stat-card {
      padding: 24px; display: flex; justify-content: space-between; align-items: flex-end;
      .stat-main { display: flex; flex-direction: column; gap: 8px; .stat-label { font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; } .stat-value { font-size: 28px; font-weight: 800; color: var(--text-main); } }
      .stat-trend {
        padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 700; display: flex; align-items: center; gap: 4px; background: #fee2e2; color: #b91c1c;
        &.positive { background: #dcfce7; color: #15803d; }
        .trend-icon { width: 14px; height: 14px; }
      }
    }

    /* Analytics Layout */
    .analytics-layout { display: grid; grid-template-columns: 1fr 340px; gap: 24px; }
    
    .chart-card {
      padding: 30px;
      .chart-header {
        display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px;
        h3 { font-size: 18px; font-weight: 800; color: var(--text-main); }
        .time-filters { display: flex; background: #f1f5f9; padding: 4px; border-radius: 8px; .time-btn { border: none; background: none; padding: 4px 12px; font-size: 11px; font-weight: 800; cursor: pointer; border-radius: 6px; &.active { background: #fff; box-shadow: 0 2px 4px rgba(0,0,0,0.05); } } }
      }
      .chart-container { position: relative; padding-bottom: 20px; }
      .svg-chart { width: 100%; height: 280px; overflow: visible; }
      .grid-line { stroke: #f1f5f9; stroke-width: 2; }
      .chart-area { transition: 1s ease-in-out; }
      .chart-line { stroke: var(--primary); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; transition: 1s ease-in-out; }
      .chart-point-bg { fill: #fff; stroke: var(--primary); stroke-width: 2; }
      .chart-point { fill: var(--primary); cursor: pointer; transition: 0.3s; &:hover { r: 8; stroke: #fff; stroke-width: 2; } }
      .x-axis { display: flex; justify-content: space-between; margin-top: 20px; span { font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; width: 60px; text-align: center; } }
    }

    /* Distribution */
    .distribution-card {
        padding: 30px; display: flex; flex-direction: column; align-items: center; gap: 30px;
        .dist-header { align-self: flex-start; h3 { font-size: 18px; font-weight: 800; color: var(--text-main); } }
        .pie-sim { width: 180px; height: 180px; }
    }
    .circular-chart { display: block; margin: 0 auto; max-width: 100%; }
    .circle-bg { fill: none; stroke: #f1f5f9; stroke-width: 3.8; }
    .circle { fill: none; stroke-width: 3.8; stroke-linecap: round; stroke: var(--primary); transition: stroke-dasharray 1s ease 0s; }
    .percentage { fill: var(--text-main); font-family: inherit; font-size: 0.5em; text-anchor: middle; font-weight: 800; }

    .dist-legend {
        display: flex; flex-direction: column; gap: 16px; width: 100%;
        .legend-item {
           display: flex; align-items: center; gap: 14px;
           .legend-color { width: 10px; height: 10px; border-radius: 3px; &.primary { background: var(--primary); } &.grey { background: #e2e8f0; } }
           .legend-meta { flex: 1; display: flex; justify-content: space-between; .l-name { font-size: 13px; font-weight: 700; color: var(--text-muted); } .l-val { font-size: 13px; font-weight: 800; color: var(--text-sidebar); } }
        }
    }

    /* Historical Data */
    .data-card {
        padding: 0; overflow: hidden;
        .panel-header { padding: 24px 30px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); h3 { font-size: 18px; font-weight: 800; color: var(--text-main); } }
        .search-box { display: flex; align-items: center; gap: 10px; padding: 8px 16px; background: #fafbfc; border-radius: 10px; border: 1px solid var(--border-strong); .icon-svg { width: 14px; color: var(--text-muted); } input { background: none; border: none; outline: none; font-size: 13px; font-weight: 600; width: 180px; } }
    }

    .report-table {
        width: 100%; border-collapse: collapse;
        th { padding: 18px 30px; background: #fafbfc; text-align: left; font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; border-bottom: 1px solid var(--border); }
        td { padding: 20px 30px; border-bottom: 1px solid var(--border); font-size: 14px; font-weight: 600; color: var(--text-sidebar); }
        .font-mono { font-family: 'JetBrains Mono', monospace; font-size: 12px; }
        .status-badge { padding: 4px 10px; border-radius: 6px; font-size: 10px; font-weight: 800; text-transform: uppercase; &.optimized, &.passed, &.stable, &.on-time { background: #dcfce7; color: #15803d; } &.warning, &.low-stock, &.delayed { background: #fff7ed; color: #9a3412; } &.critical, &.failed { background: #fee2e2; color: #b91c1c; } }
    }
  `]
})
export class ReportsComponent implements OnInit {
  constructor(private sanitizer: DomSanitizer) { }

  sanitize(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  tabs: ReportType[] = ['Production', 'Inventory', 'Machines', 'Dispatch'];
  activeTab: ReportType = 'Production';

  activeStats: ReportStat[] = [];
  chartPoints: any[] = [];
  hoverPoint: any = null;
  activeDistribution: number = 0;
  activeData: any[] = [];

  ngOnInit() {
    this.switchTab('Production');
  }

  getLinePath(): string {
    if (!this.chartPoints.length) return '';
    return this.chartPoints.reduce((path, point, i) => {
      return i === 0 ? `M ${point.x} ${point.y}` : `${path} L ${point.x} ${point.y}`;
    }, '');
  }

  getAreaPath(): string {
    const linePath = this.getLinePath();
    if (!linePath) return '';
    const lastPoint = this.chartPoints[this.chartPoints.length - 1];
    const firstPoint = this.chartPoints[0];
    return `${linePath} L ${lastPoint.x} 300 L ${firstPoint.x} 300 Z`;
  }

  switchTab(tab: ReportType) {
    this.activeTab = tab;
    this.loadReportData(tab);
  }

  loadReportData(tab: ReportType) {
    switch (tab) {
      case 'Production':
        this.activeStats = [
          { label: 'Total Yield', value: '45.2k Units', trend: '+12%', isPositive: true },
          { label: 'Overall OEE', value: '91.4%', trend: '+2.4%', isPositive: true },
          { label: 'Defect Rate', value: '0.82%', trend: '-15%', isPositive: true }
        ];
        this.chartPoints = [
          { label: 'MON', val: 75, x: 50, y: 220 },
          { label: 'TUE', val: 82, x: 170, y: 180 },
          { label: 'WED', val: 95, x: 290, y: 100 },
          { label: 'THU', val: 88, x: 410, y: 140 },
          { label: 'FRI', val: 92, x: 530, y: 120 },
          { label: 'SAT', val: 65, x: 650, y: 250 },
          { label: 'SUN', val: 40, x: 750, y: 280 }
        ];
        this.activeDistribution = 84;
        this.activeData = [
          { c1: 'PRD-X402', c2: 'Lithium Battery Mod-S', c3: '5000', c4: '5120', c5: '0.5%', status: 'Optimized' },
          { c1: 'PRD-X403', c2: 'Standard Cell-v2', c3: '8000', c4: '7850', c5: '1.2%', status: 'Stable' },
          { c1: 'PRD-X404', c2: 'Valve Housing Housing', c3: '1200', c4: '1150', c5: '2.4%', status: 'Warning' }
        ];
        break;
      case 'Inventory':
        this.activeStats = [
          { label: 'Stock Value', value: '₹14.8M', trend: '-4%', isPositive: false },
          { label: 'Turnover Ratio', value: '8.4x', trend: '+1.2%', isPositive: true },
          { label: 'Out of Stock', value: '12 Items', trend: '-22%', isPositive: true }
        ];
        this.chartPoints = [
          { label: 'MET', val: 85, x: 50, y: 150 },
          { label: 'PLA', val: 60, x: 170, y: 220 },
          { label: 'ELE', val: 92, x: 290, y: 100 },
          { label: 'CHE', val: 45, x: 410, y: 260 },
          { label: 'WIR', val: 78, x: 530, y: 170 },
          { label: 'GLA', val: 30, x: 650, y: 280 },
          { label: 'CER', val: 25, x: 750, y: 290 }
        ];
        this.activeDistribution = 65;
        this.activeData = [
          { c1: 'MAT-101', c2: 'Aluminium Sheets', c3: '450kg', c4: '320kg', c5: '1.4x', status: 'Stable' },
          { c1: 'MAT-102', c2: 'Lithium Powder', c3: '1000kg', c4: '120kg', c5: '8.2x', status: 'Low-Stock' },
          { c1: 'MAT-103', c2: 'Coolant G5', c3: '500L', c4: '480L', c5: '0.2x', status: 'Optimized' }
        ];
        break;
      case 'Machines':
        this.activeStats = [
          { label: 'Availability', value: '98.5%', trend: '+0.5%', isPositive: true },
          { label: 'Performance', value: '94.2%', trend: '-1.4%', isPositive: false },
          { label: 'Quality Score', value: '99.1%', trend: '+0.2%', isPositive: true }
        ];
        this.chartPoints = [
          { label: 'C1', val: 95, x: 50, y: 80 },
          { label: 'C2', val: 92, x: 170, y: 100 },
          { label: 'AA', val: 98, x: 290, y: 60 },
          { label: 'AB', val: 82, x: 410, y: 140 },
          { label: 'H4', val: 45, x: 530, y: 250 },
          { label: 'P1', val: 88, x: 650, y: 120 },
          { label: 'P2', val: 90, x: 750, y: 110 }
        ];
        this.activeDistribution = 91;
        this.activeData = [
          { c1: 'CNC-001', c2: 'Active', c3: '96.2%', c4: '1240h', c5: '12h', status: 'Optimized' },
          { c1: 'ARM-022', c2: 'Standby', c3: '82.4%', c4: '850h', c5: '150h', status: 'Warning' },
          { c1: 'HT-404', c2: 'Maintenance', c3: '45.0%', c4: '200h', c5: '400h', status: 'Critical' }
        ];
        break;
      case 'Dispatch':
        this.activeStats = [
          { label: 'Total Shipped', value: '1,242', trend: '+18%', isPositive: true },
          { label: 'On-Time Delivery', value: '94.8%', trend: '+2.1%', isPositive: true },
          { label: 'Avg Transit', value: '2.4 Days', trend: '-8%', isPositive: true }
        ];
        this.chartPoints = [
          { label: 'DEL', val: 95, x: 50, y: 80 },
          { label: 'MUM', val: 88, x: 170, y: 120 },
          { label: 'BLR', val: 92, x: 290, y: 100 },
          { label: 'PUN', val: 65, x: 410, y: 200 },
          { label: 'CHE', val: 72, x: 530, y: 180 },
          { label: 'KOL', val: 40, x: 650, y: 260 },
          { label: 'JAI', val: 35, x: 750, y: 280 }
        ];
        this.activeDistribution = 72;
        this.activeData = [
          { c1: 'SHP-900', c2: 'Mumbai Hub', c3: '100%', c4: 'Titan Logs', c5: '1450', status: 'On-Time' },
          { c1: 'SHP-901', c2: 'Delhi Industrial', c3: '92%', c4: 'EcoShip', c5: '820', status: 'Stable' },
          { c1: 'SHP-902', c2: 'Bangalore SEZ', c3: '65%', c4: 'Titan Logs', c5: '3200', status: 'Delayed' }
        ];
        break;
    }
  }

  exportReport() {
    alert(`Compiling ${this.activeTab} industrial audit data... CSV file generated with ${this.activeData.length} entries.`);
  }

  onSchedule() {
    alert(`Automation Trigger: Scheduling weekly ${this.activeTab} digest to internal stakeholders.`);
  }
}
