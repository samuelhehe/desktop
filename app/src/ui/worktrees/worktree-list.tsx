import * as React from 'react'
import { IWorktree } from '../../lib/git/worktree'
import { Repository } from '../../models/repository'
import { WorktreeListItem } from './worktree-list-item'
import { Loading } from '../lib/loading'

interface IWorktreeListProps {
  readonly repository: Repository
  readonly worktrees: ReadonlyArray<IWorktree>
  readonly selectedWorktree: IWorktree | null
  readonly isLoading: boolean
  readonly onSelectWorktree: (worktree: IWorktree) => void
  readonly onDeleteWorktree: (worktree: IWorktree) => void
  readonly onViewWorktreeDetails: (worktree: IWorktree) => void
}

export class WorktreeList extends React.Component<IWorktreeListProps> {
  public render() {
    const { isLoading, worktrees } = this.props

    if (isLoading) {
      return <Loading />
    }

    if (worktrees.length === 0) {
      return this.renderEmptyState()
    }

    return (
      <div className="worktree-list">
        {worktrees.map(worktree => (
          <WorktreeListItem
            key={worktree.id}
            worktree={worktree}
            repository={this.props.repository}
            isSelected={this.props.selectedWorktree?.id === worktree.id}
            onClick={() => this.props.onSelectWorktree(worktree)}
            onDelete={() => this.props.onDeleteWorktree(worktree)}
            onDetails={() => this.props.onViewWorktreeDetails(worktree)}
          />
        ))}
      </div>
    )
  }

  private renderEmptyState() {
    return (
      <div className="empty-worktree-state">
        <div className="empty-icon">
          <svg
            width="64"
            height="64"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M12 4v16m8-8H4" />
          </svg>
        </div>
        <p>No worktrees exist yet</p>
        <p className="hint">Create a worktree to work on multiple branches simultaneously</p>
      </div>
    )
  }
}