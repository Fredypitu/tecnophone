import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-skeleton-loader',
  template: `
    <div class="skeleton-container">
      <!-- Skeleton para tabla -->
      <div *ngIf="type === 'table'" class="card">
        <div class="card-header">
          <div class="skeleton skeleton-text" style="width: 200px; height: 20px;"></div>
        </div>
        <div class="card-body">
          <div *ngFor="let row of getArray(rows)" class="skeleton-row mb-3">
            <div *ngFor="let col of getArray(columns)" 
                 class="skeleton skeleton-text d-inline-block me-3"
                 [style.width.px]="getRandomWidth()"
                 style="height: 16px;">
            </div>
          </div>
        </div>
      </div>

      <!-- Skeleton para card -->
      <div *ngIf="type === 'card'" class="card">
        <div class="card-body">
          <div class="skeleton skeleton-text mb-2" style="width: 60%; height: 20px;"></div>
          <div *ngFor="let line of getArray(lines)" 
               class="skeleton skeleton-text mb-2"
               [style.width.px]="getRandomWidth()"
               style="height: 16px;">
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .skeleton {
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200px 100%;
      animation: loading 1.5s infinite;
      border-radius: 4px;
    }

    @keyframes loading {
      0% {
        background-position: -200px 0;
      }
      100% {
        background-position: calc(200px + 100%) 0;
      }
    }

    .skeleton-row {
      display: flex;
      align-items: center;
    }

    [data-bs-theme="dark"] .skeleton {
      background: linear-gradient(90deg, #374151 25%, #4b5563 50%, #374151 75%);
      background-size: 200px 100%;
    }
  `]
})
export class SkeletonLoaderComponent {
  @Input() type: 'table' | 'card' = 'table';
  @Input() rows: number = 5;
  @Input() columns: number = 4;
  @Input() lines: number = 3;

  getArray(length: number): number[] {
    return Array(length).fill(0).map((_, i) => i);
  }

  getRandomWidth(): number {
    return Math.floor(Math.random() * 100) + 80; // 80-180px
  }
}