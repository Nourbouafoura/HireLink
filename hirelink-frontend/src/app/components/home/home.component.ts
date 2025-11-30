import { Component, OnInit, AfterViewInit } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, AfterViewInit {

  constructor() { }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    this.animateStats();
  }

  private animateStats(): void {
    const statElements = document.querySelectorAll('.stat-number[data-count]');
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.startCounting(entry.target as HTMLElement);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    statElements.forEach(stat => observer.observe(stat));
  }

  private startCounting(element: HTMLElement): void {
    const target = parseInt(element.getAttribute('data-count') || '0');
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;

    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        element.textContent = target.toString() + (element.getAttribute('data-count') === '95' ? '%' : '+');
        clearInterval(timer);
      } else {
        element.textContent = Math.floor(current).toString() + (element.getAttribute('data-count') === '95' ? '%' : '+');
      }
    }, 16);
  }
}