import * as React from 'react'
import { Dialog, DialogContent, DialogFooter } from '../dialog'
import { Button } from '../lib/button'
import { Row } from '../lib/row'
import { Octicon } from '../octicons'
import * as octicons from '../octicons/octicons.generated'
import {
  IWorktree,
  getWorktreeBranchLabel,
  lockWorktree,
  unlockWorktree,
} from '../../lib/git/worktree'
import { Repository } from '../../models/repository'
import { Dispatcher } from '../dispatcher'

interface IWorktreeDetailsProps {
  readonly repository: Repository
  readonly worktree: IWorktree
  readonly dispatcher: Dispatcher
  readonly onDismissed: () => void
  readonly onChanged?: () => void
}

interface IWorktreeDetailsState {
  readonly isWorking: boolean
  readonly error: string | null
}

export class WorktreeDetails extends React.Component<
  IWorktreeDetailsProps,
  IWorktreeDetailsState
> {
  public constructor(props: IWorktreeDetailsProps) {
    super(props)
    this.state = {
      isWorking: false,
      error: null,
    }
  }

  public render() {
    const { worktree } = this.props
    const { isWorking, error } = this.state

    return (
      <Dialog
        id="worktree-details"
        title={__DARWIN__ ? 'Worktree Details' : 'Worktree details'}
        type="normal"
        loading={isWorking}
        onDismissed={this.props.onDismissed}
      >
        <DialogContent>
          <Row className="detail-row">
            <div className="detail-label">
              <Octicon symbol={octicons.gitBranch} />
              <span>Branch</span>
            </div>
            <div className="detail-value">{getWorktreeBranchLabel(worktree)}</div>
          </Row>

          <Row className="detail-row">
            <div className="detail-label">
              <Octicon symbol={octicons.fileCode} />
              <span>Commit</span>
            </div>
            <div className="detail-value">
              {worktree.sha ? worktree.sha.substring(0, 7) : 'N/A'}
            </div>
          </Row>

          <Row className="detail-row">
            <div className="detail-label">
              <Octicon symbol={octicons.fileDirectory} />
              <span>Path</span>
            </div>
            <div className="detail-value path-value">{worktree.path}</div>
          </Row>

          <Row className="detail-row">
            <div className="detail-label">
              <Octicon symbol={octicons.lock} />
              <span>Status</span>
            </div>
            <div className="detail-value">
              {worktree.isLocked ? (
                <span className="locked-status">Locked</span>
              ) : (
                <span className="unlocked-status">Unlocked</span>
              )}
            </div>
          </Row>

          <Row className="detail-row">
            <div className="detail-label">
              <Octicon symbol={octicons.home} />
              <span>Type</span>
            </div>
            <div className="detail-value">
              {worktree.isMain ? (
                <span className="main-status">Main Worktree</span>
              ) : (
                <span className="linked-status">Linked Worktree</span>
              )}
            </div>
          </Row>

          {error && (
            <Row className="error-row">
              <span className="error-message">{error}</span>
            </Row>
          )}
        </DialogContent>

        <DialogFooter>
          <Button onClick={this.props.onDismissed} disabled={isWorking}>
            Close
          </Button>
          {!worktree.isMain && (
            <Button onClick={this.onSwitch} disabled={isWorking}>
              <Octicon symbol={octicons.check} />
              {__DARWIN__ ? 'Switch to Worktree' : 'Switch to worktree'}
            </Button>
          )}
          {worktree.isLocked ? (
            <Button onClick={this.onUnlock} disabled={isWorking}>
              <Octicon symbol={octicons.unlock} />
              Unlock
            </Button>
          ) : (
            <Button onClick={this.onLock} disabled={isWorking}>
              <Octicon symbol={octicons.lock} />
              Lock
            </Button>
          )}
        </DialogFooter>
      </Dialog>
    )
  }

  private onSwitch = () => {
    this.props.dispatcher.addRepositories([this.props.worktree.path])
    this.props.onDismissed()
  }

  private onLock = async () => {
    this.setState({ isWorking: true, error: null })
    try {
      await lockWorktree(this.props.repository, this.props.worktree.path)
      this.props.onChanged?.()
      this.props.onDismissed()
    } catch (error) {
      this.setState({
        isWorking: false,
        error:
          error instanceof Error ? error.message : 'Failed to lock worktree',
      })
    }
  }

  private onUnlock = async () => {
    this.setState({ isWorking: true, error: null })
    try {
      await unlockWorktree(this.props.repository, this.props.worktree.path)
      this.props.onChanged?.()
      this.props.onDismissed()
    } catch (error) {
      this.setState({
        isWorking: false,
        error:
          error instanceof Error ? error.message : 'Failed to unlock worktree',
      })
    }
  }
}
