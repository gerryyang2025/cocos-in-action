import { _decorator, Component, Node, sys } from 'cc';
import {
  BEST_SCORE_KEY,
  GameState,
  INPUT_ENABLE_DELAY,
  JumpEndPayload,
} from './GameDefine';
import { PlayerController } from '../player/PlayerController';
import { RoadGenerator } from '../world/RoadGenerator';
import { CameraFollow } from '../world/CameraFollow';
import { UIController } from '../ui/UIController';

const { ccclass } = _decorator;

@ccclass('GameManager')
export class GameManager extends Component {
  private _state = GameState.INIT;
  private _roundIndex = 0;
  private _currentScore = 0;
  private _bestScore = 0;

  private _roadGenerator: RoadGenerator | null = null;
  private _playerCtrl: PlayerController | null = null;
  private _cameraFollow: CameraFollow | null = null;
  private _uiController: UIController | null = null;

  public initialize(
    roadGenerator: RoadGenerator,
    playerCtrl: PlayerController,
    cameraFollow: CameraFollow,
    uiController: UIController,
  ) {
    this._roadGenerator = roadGenerator;
    this._playerCtrl = playerCtrl;
    this._cameraFollow = cameraFollow;
    this._uiController = uiController;
  }

  start() {
    if (!this._roadGenerator || !this._playerCtrl || !this._cameraFollow || !this._uiController) {
      return;
    }

    this._bestScore = this.loadBestScore();
    this._playerCtrl.node.on(PlayerController.EVENT_JUMP_END, this.onPlayerJumpEnd, this);
    this._uiController.setStartHandler(() => this.startRound());
    this._uiController.setRetryHandler(() => this.startRound());
    this.enterIntro();
  }

  onDestroy() {
    this._playerCtrl?.node.off(PlayerController.EVENT_JUMP_END, this.onPlayerJumpEnd, this);
  }

  private enterIntro() {
    this._state = GameState.INIT;
    this.prepareRound();
    this._uiController?.showStartMenu(this._bestScore);
  }

  private startRound() {
    this._state = GameState.PLAYING;
    this.prepareRound();
    this._uiController?.showPlayingUI(this._bestScore);
    this.scheduleOnce(() => {
      this._playerCtrl?.setInputActive(true);
    }, INPUT_ENABLE_DELAY);
  }

  private prepareRound() {
    this._roundIndex += 1;
    this._currentScore = 0;

    this._playerCtrl?.setInputActive(false);
    this._playerCtrl?.resetPlayer();
    this._cameraFollow?.resetFollow();
    this._roadGenerator?.generateRoad(Math.min(Math.floor(this._roundIndex / 3), 5));

    this._uiController?.updateSteps(0);
    this._uiController?.updateBest(this._bestScore);
  }

  private onPlayerJumpEnd(payload: JumpEndPayload) {
    if (this._state !== GameState.PLAYING || !this._roadGenerator) {
      return;
    }

    const moveIndex = payload.moveIndex;
    const visibleScore = Math.min(moveIndex, this._roadGenerator.getRoadLength());
    this._currentScore = Math.max(this._currentScore, visibleScore);
    this._uiController?.updateSteps(this._currentScore);

    if (this._currentScore > this._bestScore) {
      this._bestScore = this._currentScore;
      this._uiController?.updateBest(this._bestScore);
      this.saveBestScore();
    }

    if (moveIndex >= this._roadGenerator.getRoadLength()) {
      this.finishRound('You outran the final landing.');
      return;
    }

    if (!this._roadGenerator.isSafe(moveIndex)) {
      this.finishRound('You missed the rooftop gap.');
    }
  }

  private finishRound(reason: string) {
    if (this._state !== GameState.PLAYING) {
      return;
    }

    this._state = GameState.RESULT;
    this._playerCtrl?.setInputActive(false);
    this._uiController?.showResult(this._currentScore, this._bestScore, reason);
  }

  private loadBestScore() {
    const raw = sys.localStorage.getItem(BEST_SCORE_KEY);
    const value = Number(raw);
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  }

  private saveBestScore() {
    sys.localStorage.setItem(BEST_SCORE_KEY, String(this._bestScore));
  }
}
