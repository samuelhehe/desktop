import * as React from 'react'
import { Octicon } from '../octicons'
import * as octicons from '../octicons/octicons.generated'
import {
  IWorktree,
  getWorktreeBranchLabel,
  getWorktreePathLabel,
} from '../../lib/git/worktree'
import { Repository } from '../../models/repository'

interface IWorktreeListItemProps {
  readonly worktree: IWorktree
  readonly repository: Repository
  readonly isSelected: boolean
  readonly onClick: () => void
  readonly onDelete: () => void
  readonly onDetails: () => void
}

export class WorktreeListItem extends React.Component<IWorktreeListItemProps> {
  public render() {
    const { worktree, isSelected } = this.props
    const branchLabel = getWorktreeBranchLabel(worktree)
    const pathLabel = getWorktreePathLabel(worktree.path)

    return (
      <div
        className={`worktree-list-item ${isSelected ? 'selected' : ''}`}
        onClick={this.props.onClick}
      >
        <div className="worktree-icon">
          <Octicon symbol={octicons.gitBranch} />
        </div>

        <div className="worktree-info">
          <div
            className="worktree-primary"
            title={
              worktree.branch
                ? `Branch: ${worktree.branch}`
                : branchLabel
            }
          >
            <span className="branch-name">{branchLabel}</span>
            {worktree.isMain && <span className="main-badge">Main</span>}
            {worktree.isLocked && <span className="locked-badge">Locked</span>}
          </div>
          <div className="worktree-secondary" title={worktree.path}>
            {pathLabel}
          </div>
        </div>

        <div className="worktree-actions">
          <button
            className="action-button details-button"
            onClick={this.onDetailsClick}
            title="View details"
          >
            <Octicon symbol={octicons.info} />
          </button>
          {!worktree.isMain && (
            <button
              className="action-button delete-button"
              onClick={this.onDeleteClick}
              title="Delete worktree"
            >
              <Octicon symbol={octicons.trash} />
            </button>
          )}
        </div>
      </div>
    )
  }

  private onDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    this.props.onDelete()
  }

  private onDetailsClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    this.props.onDetails()
  }
}
