import { Component, OnInit, inject, ViewEncapsulation, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

// Modern ESM imports for 0.7.3
import { create } from 'jsondiffpatch';
import * as htmlFormatter from 'jsondiffpatch/formatters/html';

@Component({
  selector: 'app-diff',
  standalone: true,
  template: `
    <div class="diff-container">
      <h3>JSON Diff Result</h3>

      @if (diffHtml()) {
        <div class="diff-viewer" [innerHTML]="diffHtml()"></div>
      } @else {
        <div class="loading">Fetching comparison...</div>
      }
    </div>
  `,
  styles: [`
    .diff-container { padding: 20px; }
    .diff-viewer {
      border: 1px solid #ccc;
      border-radius: 8px;
      padding: 1rem;
      background: #fafafa;
    }
  `],
  encapsulation: ViewEncapsulation.None // REQUIRED to apply jsondiffpatch styles
})
export class DiffComponent implements OnInit {
  private http = inject(HttpClient);
  private sanitizer = inject(DomSanitizer);

  private id: string = '695ce06dd4a63ac4073e92a0';
  private v1:number = 1;
  private v2:number = 2;


  // Using Angular Signals for modern state management
  diffHtml = signal<SafeHtml | null>(null);

  private differ = create({
    objectHash: (obj: any) => obj.id || obj._id
  });

  ngOnInit(): void {
    // Replace with your Spring Boot URL
    this.http.get<{left: any, right: any}>('http://localhost:8080/entity-test1/get/' + this.id+'/diff/'+this.v1+'/'+this.v2)
      .subscribe({
        next: (data) => {
          const delta = this.differ.diff(data.left, data.right);

          if (delta) {
            const rawHtml = htmlFormatter.format(delta, data.left);
            if (rawHtml != null) {
              this.diffHtml.set(this.sanitizer.bypassSecurityTrustHtml(rawHtml));
            }
          } else {
            this.diffHtml.set('Items are identical');
          }
        },
        error: (err) => console.error('Backend connection failed', err)
      });
  }
}
