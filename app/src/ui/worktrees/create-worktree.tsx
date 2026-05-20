import * as React from 'react'
import * as Path from 'path'
import { Dialog, DialogContent, DialogFooter } from '../dialog'
import { TextBox } from '../lib/text-box'
import { OkCancelButtonGroup } from '../dialog/ok-cancel-button-group'
import { Row } from '../lib/row'
import { Octicon } from '../octicons'
import * as octicons from '../octicons/octicons.generated'
import { Repository } from '../../models/repository'
import { Branch } from '../../models/branch'
import { Select } from '../lib/select'
import { createWorktree } from '../../lib/git/worktree'

interface ICreateWorktreeProps {
  readonly repository: Repository
  readonly branches: ReadonlyArray<Branch>
  readonly onDismissed: () => void
  readonly onCreated?: () => void
}

interface ICreateWorktreeState {
  readonly path: string
  readonly branch: string
  readonly commit: string
  readonly isValid: boolean
  readonly error: string | null
  readonly isCreating: boolean
}

export class CreateWorktree extends React.Component<
  ICreateWorktreeProps,
  ICreateWorktreeState
> {
  public constructor(props: ICreateWorktreeProps) {
    super(props)
    this.state = {
      path: '',
      branch: '',
      commit: '',
      isValid: false,
      error: null,
      isCreating: false,
    }
  }

  public componentDidMount() {
    this.validate()
  }

  public render() {
    const { branch, path, commit, error, isCreating } = this.state

    return (
      <Dialog
        id="create-worktree"
        title={__DARWIN__ ? 'Create Worktree' : 'Create worktree'}
        type="normal"
        loading={isCreating}
        onDismissed={this.props.onDismissed}
      >
        <DialogContent>
          <Row>
            <Select
              label="Branch"
              value={branch}
              onChange={this.onBranchChanged}
              disabled={isCreating}
            >
              <option value="">Select a branch...</option>
              {this.props.branches.map(b => (
                <option key={b.name} value={b.name}>
                  {b.name}
                </option>
              ))}
            </Select>
          </Row>

          <Row>
            <TextBox
              label="Path"
              value={path}
              onValueChanged={this.onPathChanged}
              placeholder="Absolute path for the new worktree"
              disabled={isCreating}
            />
          </Row>

          <Row>
            <TextBox
              label={__DARWIN__ ? 'Commit (Optional)' : 'Commit (optional)'}
              value={commit}
              onValueChanged={this.onCommitChanged}
              placeholder="Commit SHA or ref (creates a new branch when combined with branch)"
              disabled={isCreating}
            />
          </Row>

          {error && (
            <Row className="error-row">
              <Octicon symbol={octicons.alert} className="error-icon" />
              <span className="error-message">{error}</span>
            </Row>
          )}
        </DialogContent>

        <DialogFooter>
          <OkCancelButtonGroup
            okButtonText={__DARWIN__ ? 'Create Worktree' : 'Create worktree'}
            okButtonDisabled={!this.state.isValid || isCreating}
            onOkButtonClick={this.onCreate}
          />
        </DialogFooter>
      </Dialog>
    )
  }

  private onBranchChanged = (event: React.FormEvent<HTMLSelectElement>) => {
    const branch = event.currentTarget.value
    const suggestedPath = this.suggestPathForBranch(branch)
    this.setState(
      prevState => ({
        branch,
        path: prevState.path.trim() === '' ? suggestedPath : prevState.path,
      }),
      this.validate
    )
  }

  private suggestPathForBranch(branch: string): string {
    if (!branch) {
      return ''
    }

    const repoPath = this.props.repository.path
    const parentDir = Path.dirname(repoPath)
    const repoName = Path.basename(repoPath)
    const safeBranchName = branch.replace(/\//g, '-')

    return Path.join(parentDir, `${repoName}-${safeBranchName}`)
  }

  private onPathChanged = (path: string) => {
    this.setState({ path }, this.validate)
  }

  private onCommitChanged = (commit: string) => {
    this.setState({ commit }, this.validate)
  }

  private validate = () => {
    const { path, branch, commit } = this.state
    let isValid = false
    let error: string | null = null

    if (!path.trim()) {
      error = 'Please enter a path for the worktree'
    } else if (!branch.trim() && !commit.trim()) {
      error = 'Please select a branch or enter a commit reference'
    } else {
      isValid = true
      error = null
    }

    this.setState({ isValid, error })
  }

  private onCreate = async () => {
    if (!this.state.isValid || this.state.isCreating) {
      return
    }

    const { path, branch, commit } = this.state

    this.setState({ isCreating: true, error: null })

    try {
      await createWorktree(
        this.props.repository,
        path.trim(),
        branch.trim() || undefined,
        commit.trim() || undefined
      )
      this.props.onCreated?.()
      this.props.onDismissed()
    } catch (error) {
      this.setState({
        isCreating: false,
        error:
          error instanceof Error ? error.message : 'Failed to create worktree',
      })
    }
  }
}
