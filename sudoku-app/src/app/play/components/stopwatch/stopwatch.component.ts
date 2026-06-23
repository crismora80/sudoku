import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { StopwatchMediatorService } from './stopwatch.mediator.service';

@Component({
  selector: 'app-stopwatch',
  templateUrl: './stopwatch.component.html',
  styleUrls: ['./stopwatch.component.scss'],
})
export class StopwatchComponent implements OnInit, OnDestroy {

  seconds = 0;
  minutes = 0;
  hours = 0;

  interval: any;

  private destroy$ = new Subject<void>();

  constructor(private stopwatchMediatorSvc: StopwatchMediatorService) { }

  ngOnInit() {
    this.stopwatchMediatorSvc.pauseTimer$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.pauseTimer();
    });
    this.stopwatchMediatorSvc.startTimer$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.startTimer();
    });
    this.stopwatchMediatorSvc.resetTimer$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.stopTimer();
      this.startTimer();
    });
    this.stopwatchMediatorSvc.stopTimer$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.stopTimer();
    });
    this.startTimer();
  }

  ngOnDestroy(): void {
    this.stopTimer();
    this.destroy$.next();
    this.destroy$.complete();
  }

  getFormatted(value: number): string {
    return value.toString().padStart(2, '0');
  }

  private startTimer(): void {
    const MAX_SECONDS = 60;
    const MAX_MINUTES = 60;
    const MAX_HOURS = 24;

    this.interval = setInterval(() => {
      if (this.seconds < MAX_SECONDS - 1) {
        this.seconds++;
      } else {
        this.seconds = 0;
        if (this.minutes < MAX_MINUTES - 1) {
          this.minutes++;
        } else {
          this.minutes = 0;
          if (this.hours < MAX_HOURS - 1) {
            this.hours++;
          } else {
            this.hours = 0;
          }
        }
      }
    }, 1000)
  }

  private stopTimer() {
    this.pauseTimer();

    this.seconds = 0;
    this.minutes = 0;
    this.hours = 0;
  }

  private pauseTimer() {
    if (this.interval) {
      clearInterval(this.interval);
    }
  }
}
