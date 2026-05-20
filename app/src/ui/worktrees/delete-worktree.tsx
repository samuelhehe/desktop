import * as React from 'react'
import { Dialog, DialogContent, DialogFooter } from '../dialog'
import { Button } from '../lib/button'
import { Row } from '../lib/row'
import { Octicon } from '../octicons'
import * as octicons from '../octicons/octicons.generated'
import { IWorktree, removeWorktree } from '../../lib/git/worktree'
import { Repository } from '../../models/repository'

interface IDeleteWorktreeProps {
  readonly repository: Repository
  readonly worktree: IWorktree
  readonly onDismissed: () => void
  readonly onDeleted?: () => void
}

interface IDeleteWorktreeState {
  readonly forceDelete: boolean
  readonly isDeleting: boolean
  readonly error: string | null
}

export class DeleteWorktree extends React.Component<
  IDeleteWorktreeProps,
  IDeleteWorktreeState
> {
  public constructor(props: IDeleteWorktreeProps) {
    super(props)
    this.state = {
      forceDelete: false,
      isDeleting: false,
      error: null,
    }
  }

  public render() {
    const { worktree } = this.props
    const { forceDelete, isDeleting, error } = this.state

    return (
      <Dialog
        id="delete-worktree"
        title={__DARWIN__ ? 'Delete Worktree' : 'Delete worktree'}
        type="warning"
        loading={isDeleting}
        onDismissed={this.props.onDismissed}
      >
        <DialogContent>
          <Row className="delete-worktree-content">
            <Octicon symbol={octicons.alert} className="warning-icon" />
            <div className="warning-content">
              <p>
                Are you sure you want to delete the worktree at{' '}
                <span className="path-highlight">{worktree.path}</span>?
              </p>
              {worktree.isLocked && (
                <p className="locked-warning">
                  This worktree is locked. You must enable force deletion to
                  proceed.
                </p>
              )}
              {!worktree.isLocked && (
                <p className="warning-hint">
                  This will remove the worktree directory from your filesystem.
                </p>
              )}
              {error && <p className="error-message">{error}</p>}
            </div>
          </Row>

          <Row className="force-delete-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={forceDelete}
                onChange={this.onForceDeleteChanged}
                disabled={isDeleting}
              />
              <span className="checkbox-text">
                {__DARWIN__
                  ? 'Force Delete (Even if Locked or Has Uncommitted Changes)'
                  : 'Force delete (even if locked or has uncommitted changes)'}
              </span>
            </label>
          </Row>
        </DialogContent>

        <DialogFooter>
          <Button onClick={this.props.onDismissed} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            onClick={this.onDelete}
            disabled={(worktree.isLocked && !forceDelete) || isDeleting}
            className="danger"
          >
            {__DARWIN__ ? 'Delete Worktree' : 'Delete worktree'}
          </Button>
        </DialogFooter>
      </Dialog>
    )
  }

  private onForceDeleteChanged = (e: React.ChangeEvent<HTMLInputElement>) => {
    this.setState({ forceDelete: e.target.checked })
  }

  private onDelete = async () => {
    const { worktree, repository } = this.props
    const { forceDelete } = this.state

    this.setState({ isDeleting: true, error: null })

    try {
      await removeWorktree(repository, worktree.path, forceDelete)
      this.props.onDeleted?.()
      this.props.onDismissed()
    } catch (error) {
      this.setState({
        isDeleting: false,
        error:
          error instanceof Error ? error.message : 'Failed to delete worktree',
      })
    }
  }
}
