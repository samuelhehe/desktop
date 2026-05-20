import * as React from 'react'
import { Repository } from '../../models/repository'
import { Branch } from '../../models/branch'
import { Dispatcher } from '../dispatcher'
import { IWorktree, getWorktrees } from '../../lib/git/worktree'
import { WorktreeList } from './worktree-list'
import { PopupType } from '../../models/popup'

export interface IWorktreesActions {
  readonly create: () => void
}

interface IWorktreesContainerProps {
  readonly repository: Repository
  readonly dispatcher: Dispatcher
  readonly allBranches: ReadonlyArray<Branch>
  readonly onRegisterActions?: (actions: IWorktreesActions) => void
  readonly onWorktreeCountChange?: (count: number) => void
}

interface IWorktreesContainerState {
  readonly worktrees: ReadonlyArray<IWorktree>
  readonly selectedWorktree: IWorktree | null
  readonly isLoading: boolean
  readonly error: string | null
}

export class WorktreesContainer extends React.Component<
  IWorktreesContainerProps,
  IWorktreesContainerState
> {
  public constructor(props: IWorktreesContainerProps) {
    super(props)
    this.state = {
      worktrees: [],
      selectedWorktree: null,
      isLoading: true,
      error: null,
    }
  }

  public async componentDidMount() {
    this.props.onRegisterActions?.({ create: this.onCreateClick })
    await this.loadWorktrees()
  }

  public async componentDidUpdate(prevProps: IWorktreesContainerProps) {
    if (prevProps.repository.id !== this.props.repository.id) {
      await this.loadWorktrees()
    }

    if (prevProps.onRegisterActions !== this.props.onRegisterActions) {
      this.props.onRegisterActions?.({ create: this.onCreateClick })
    }
  }

  public render() {
    const { isLoading, error } = this.state

    return (
      <div className="worktrees-container">
        {error && (
          <div className="worktrees-error" role="alert">
            {error}
          </div>
        )}
        <WorktreeList
          repository={this.props.repository}
          worktrees={this.state.worktrees}
          selectedWorktree={this.state.selectedWorktree}
          isLoading={isLoading}
          onSelectWorktree={this.onSelectWorktree}
          onDeleteWorktree={this.onDeleteWorktree}
          onViewWorktreeDetails={this.onViewWorktreeDetails}
        />
      </div>
    )
  }

  private async loadWorktrees() {
    try {
      this.setState({ isLoading: true, error: null })
      const worktrees = await getWorktrees(this.props.repository)

      const repoPath = this.props.repository.path
      const worktreesWithMain = worktrees.map(w => ({
        ...w,
        isMain: w.path === repoPath,
      }))

      this.setState({ worktrees: worktreesWithMain, isLoading: false })
      this.props.onWorktreeCountChange?.(worktreesWithMain.length)
    } catch (error) {
      this.setState({
        isLoading: false,
        error:
          error instanceof Error ? error.message : 'Failed to load worktrees',
      })
    }
  }

  private onSelectWorktree = (worktree: IWorktree) => {
    this.setState({ selectedWorktree: worktree })
  }

  private onCreateClick = () => {
    this.props.dispatcher.showPopup({
      type: PopupType.CreateWorktree,
      repository: this.props.repository,
      onCreated: () => {
        void this.loadWorktrees()
      },
    })
  }

  private onDeleteWorktree = (worktree: IWorktree) => {
    this.props.dispatcher.showPopup({
      type: PopupType.DeleteWorktree,
      repository: this.props.repository,
      worktree,
      onDeleted: () => {
        void this.loadWorktrees()
      },
    })
  }

  private onViewWorktreeDetails = (worktree: IWorktree) => {
    this.props.dispatcher.showPopup({
      type: PopupType.WorktreeDetails,
      repository: this.props.repository,
      worktree,
      onChanged: () => {
        void this.loadWorktrees()
      },
    })
  }
}
