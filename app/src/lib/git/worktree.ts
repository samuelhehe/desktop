import * as Path from 'path'

import { git } from './core'
import { Repository } from '../../models/repository'

export interface IWorktree {
  id: string
  path: string
  branch: string | null
  sha: string | null
  isMain: boolean
  isLocked: boolean
}

export async function getWorktreeCheckedOutBranches(
  repository: Repository
): Promise<ReadonlySet<string>> {
  const result = await git(
    ['worktree', 'list', '--porcelain', '-z'],
    repository.path,
    'getWorktreeCheckedOutBranches'
  )

  const branches = new Set<string>()
  const blocks = result.stdout.split('\0\0')

  for (const block of blocks) {
    for (const line of block.split('\0')) {
      if (line.startsWith('branch ')) {
        const branch = parseWorktreeBranchRef(line.substring('branch '.length))
        if (branch) {
          branches.add(branch)
        }
      }
    }
  }

  return branches
}

export async function getWorktrees(repository: Repository): Promise<ReadonlyArray<IWorktree>> {
  const result = await git(
    ['worktree', 'list', '--porcelain'],
    repository.path,
    'getWorktrees'
  )

  const worktrees: IWorktree[] = []
  const blocks = result.stdout.trim().split('\n\n')

  for (const block of blocks) {
    const parsed = parseWorktreeBlock(block)
    if (!parsed) {
      continue
    }

    let worktree = parsed
    if (!worktree.branch) {
      const resolvedBranch = await resolveWorktreeBranch(worktree.path)
      if (resolvedBranch) {
        worktree = { ...worktree, branch: resolvedBranch }
      }
    }

    worktrees.push(worktree)
  }

  return worktrees
}

/** Strip `refs/heads/` from porcelain branch refs. */
export function parseWorktreeBranchRef(ref: string): string | null {
  if (ref === '(detached HEAD)') {
    return null
  }

  const headsPrefix = 'refs/heads/'
  if (ref.startsWith(headsPrefix)) {
    return ref.substring(headsPrefix.length)
  }

  return ref
}

/**
 * Primary list label: the branch checked out in this worktree.
 * Falls back to detached commit only when no branch is associated.
 */
export function getWorktreeBranchLabel(worktree: IWorktree): string {
  if (worktree.branch) {
    return worktree.branch
  }

  if (worktree.sha) {
    return `Detached @ ${worktree.sha.substring(0, 7)}`
  }

  return 'Detached HEAD'
}

/** Resolve the current branch name from inside a worktree directory. */
async function resolveWorktreeBranch(worktreePath: string): Promise<string | null> {
  try {
    const result = await git(
      ['rev-parse', '--abbrev-ref', 'HEAD'],
      worktreePath,
      'resolveWorktreeBranch'
    )

    const name = result.stdout.trim()
    if (name === '' || name === 'HEAD') {
      return null
    }

    return parseWorktreeBranchRef(name) ?? name
  } catch {
    return null
  }
}

/** Secondary list label: folder name only (full path in tooltip). */
export function getWorktreePathLabel(path: string): string {
  return Path.basename(path)
}

function parseWorktreeBlock(block: string): IWorktree | null {
  const lines = block.split('\n')
  let path = ''
  let branch: string | null = null
  let sha: string | null = null
  let isLocked = false
  let isDetached = false

  for (const line of lines) {
    if (line.startsWith('worktree ')) {
      path = line.substring('worktree '.length)
    } else if (line.startsWith('branch ')) {
      branch = parseWorktreeBranchRef(line.substring('branch '.length))
    } else if (line === 'detached') {
      isDetached = true
    } else if (line.startsWith('HEAD ')) {
      sha = line.substring('HEAD '.length)
    } else if (line.startsWith('locked')) {
      isLocked = true
    }
  }

  if (isDetached) {
    branch = null
  }

  if (!path) {
    return null
  }

  return {
    id: path,
    path,
    branch,
    sha,
    isMain: false,
    isLocked,
  }
}

export async function createWorktree(
  repository: Repository,
  path: string,
  branch?: string,
  commit?: string
): Promise<void> {
  const args = ['worktree', 'add']

  if (branch && commit) {
    // Create a new branch at the given commit.
    args.push('-b', branch, path, commit)
  } else if (branch) {
    // Check out an existing branch in a new worktree.
    args.push(path, branch)
  } else if (commit) {
    // Detached HEAD at the given commit.
    args.push(path, commit)
  } else {
    throw new Error('A branch or commit is required to create a worktree.')
  }

  await git(args, repository.path, 'createWorktree')
}

export async function removeWorktree(repository: Repository, path: string, force: boolean = false): Promise<void> {
  const args = ['worktree', 'remove']
  
  if (force) {
    args.push('-f')
  }
  
  args.push(path)
  
  await git(args, repository.path, 'removeWorktree')
}

export async function lockWorktree(repository: Repository, path: string, reason?: string): Promise<void> {
  const args = ['worktree', 'lock', path]
  
  if (reason) {
    args.push('-m', reason)
  }
  
  await git(args, repository.path, 'lockWorktree')
}

export async function unlockWorktree(repository: Repository, path: string): Promise<void> {
  await git(['worktree', 'unlock', path], repository.path, 'unlockWorktree')
}

export async function pruneWorktrees(repository: Repository): Promise<void> {
  await git(['worktree', 'prune'], repository.path, 'pruneWorktrees')
}
