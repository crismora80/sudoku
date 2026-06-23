
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';

import { SudokuLogicService } from '../../services/sudoku-logic/sudoku-logic.service';
import { DifficultyLevel, SudokuTable } from '../table/table.model';
import { TableMediatorService } from '../table/table.mediator.service';
import { ButtonIcon } from '../../../shared/button-icon/button-icon.module';
import { GameChooserService } from '../../services/game-chooser/game-chooser.service';
import { CanDeactivateComponent } from '../../guards/can.leave.page.guard';
import { AlertService } from '../../services/alert/alert.service';
import { StopwatchMediatorService } from '../stopwatch/stopwatch.mediator.service';

@Component({
  selector: 'app-play-page',
  templateUrl: './play-page.component.html',
  styleUrls: ['./play-page.component.scss'],
})
export class PlayPageComponent implements OnInit, CanDeactivateComponent {
  sudokuTable: SudokuTable = [];
  difficultyLevel: DifficultyLevel = DifficultyLevel.Easy;
  loading?: HTMLIonLoadingElement;
  alertButtons = ['No', 'Yes'];

  ButtonIcon = ButtonIcon;

  constructor(
    private sudokuLogicSvc: SudokuLogicService,
    private route: ActivatedRoute,
    private router: Router,
    private tableMediatorSvc: TableMediatorService,
    private gameChooserSvc: GameChooserService,
    private alertSvc: AlertService,
    private stopwatchMediatorSvc: StopwatchMediatorService
  ) { }

  ngOnInit() {
    this.sudokuTable = this.sudokuLogicSvc.generateEmptyTable();
    this.route.queryParams.subscribe((queryParams: Params) => {
      this.difficultyLevel = Number.parseInt(queryParams['difficulty']);
      this.getNewTable();
    })
  }

  async canDeactivate(): Promise<boolean> {
    if (this.sudokuLogicSvc.checkIfTableIsFullAndCorrect(this.sudokuTable)) {
      return true;
    }
    this.stopwatchMediatorSvc.pauseTimer$.next();
    return this.alertSvc.showQuitAlert();
  }

  onResetClicked(): void {
    this.stopwatchMediatorSvc.pauseTimer$.next();
    this.alertSvc.showResetAlert({ yes: this.onConfirmResetGameClicked.bind(this), no: this.onCancelResetGameClicked.bind(this) });
  }

  async onKeyPressed(digit: string) {
    this.tableMediatorSvc.updateCell$.next(digit);
    if (this.sudokuLogicSvc.checkIfTableIsFullAndCorrect(this.sudokuTable)) {
      this.stopwatchMediatorSvc.pauseTimer$.next();
      this.alertSvc.showWonGameAlert({ no: this.goBackToMainPage.bind(this), yes: this.onConfirmNewGameClicked.bind(this) });
    }
  }

  private goBackToMainPage(): void {
    this.stopwatchMediatorSvc.stopTimer$.next();
    this.router.navigateByUrl('');
  }

  private async getNewTable(): Promise<void> {
    this.gameChooserSvc.getGame(this.difficultyLevel).subscribe((sudokuTable: SudokuTable) => this.sudokuTable = sudokuTable);
    //this.gameChooserSvc.getDummyGame().subscribe((sudokuTable: SudokuTable) => this.sudokuTable = sudokuTable);
  }

  private onConfirmResetGameClicked(): void {
    this.sudokuLogicSvc.resetTable(this.sudokuTable);
    this.stopwatchMediatorSvc.resetTimer$.next();
  }

  private onCancelResetGameClicked(): void {
    this.stopwatchMediatorSvc.startTimer$.next();
  }

  private onConfirmNewGameClicked(): void {
    this.getNewTable();
    this.stopwatchMediatorSvc.resetTimer$.next();
  }

  private onConfirmQuitGameClicked(): void {
    debugger
    this.stopwatchMediatorSvc.resetTimer$.next();
  }

  private onCancelQuitGameClicked(): void {
    debugger
    this.stopwatchMediatorSvc.startTimer$.next();
  }
}
