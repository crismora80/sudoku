import { Injectable } from "@angular/core";
import { Subject } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class StopwatchMediatorService {
    pauseTimer$ = new Subject<void>();
    startTimer$ = new Subject<void>();
    resetTimer$ = new Subject<void>();
    stopTimer$ = new Subject<void>();
}