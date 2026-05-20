# [GitHub Desktop](https://desktop.github.com)

基于上游 [GitHub Desktop](https://desktop.github.com/) 的 fork，在保留原有 Git / GitHub 工作流的基础上，增加了 **Git worktree（工作树）** 的可视化管理能力。

[GitHub Desktop](https://desktop.github.com/) 本身是开源的 [Electron](https://www.electronjs.org/) 应用，使用 [TypeScript](https://www.typescriptlang.org) 与 [React](https://reactjs.org/) 构建。

## Worktree 功能（本 fork 新增）

Git worktree 允许在同一仓库下同时检出多个分支到不同目录，便于并行开发、对比改动或在不同功能分支间切换，而无需反复 `stash` / `checkout`。

### 功能概览

| 能力 | 说明 |
|------|------|
| 列表与计数 | 在分支侧栏新增 **Worktrees** 标签页，展示当前仓库下所有 worktree（含主工作树），标签上显示数量气泡 |
| 创建 | 选择已有分支或填写 commit，指定目录路径；选分支时可自动建议路径（`仓库名-分支名`，`/` 替换为 `-`） |
| 删除 | 非主 worktree 可删除；支持强制删除（已锁定或未提交变更时） |
| 详情 | 查看分支、commit、路径、锁定状态；可锁定 / 解锁 |
| 切换 | 将 linked worktree 的路径作为本地仓库添加到 Desktop，便于在该目录继续操作 |
| 分支修剪安全 | 后台分支清理会跳过已在任意 worktree 中检出的分支，避免误删 |

### 使用方式

1. 打开仓库后，点击左侧 **Current Branch** 展开分支面板。
2. 切换到 **Worktrees** 标签页。
3. 点击标签栏右侧 **+** 创建 worktree，或在列表项上使用 **详情** / **删除**。

**菜单与快捷键**

| 入口 | 位置 | 快捷键 |
|------|------|--------|
| 显示 worktree 列表 | View → Show Worktrees List | `Cmd/Ctrl+Alt+W` |
| 管理 worktree | Branch → Manage Worktrees… | `Cmd/Ctrl+Shift+W` |
| 管理 worktree | Repository → Manage Worktrees… | — |

以上菜单项会打开分支折叠面板并定位到 **Worktrees** 标签。

### 创建 worktree 的三种模式

创建对话框对应 `git worktree add` 的几种用法：

- **仅分支**：在指定路径检出已有分支（`git worktree add <path> <branch>`）。
- **分支 + Commit**：在指定 commit 上创建新分支并检出（`git worktree add -b <branch> <path> <commit>`）。
- **仅 Commit**：在指定路径以 detached HEAD 检出某 commit（`git worktree add <path> <commit>`）。

选择分支后，若路径为空，会自动填充建议路径（与仓库同级的 `仓库名-分支名` 目录）。

### 实现结构（便于二次开发）

```
app/src/lib/git/worktree.ts          # Git 封装：list / add / remove / lock / unlock / prune
app/src/ui/worktrees/                # UI：列表、创建、删除、详情、容器
app/src/ui/branches/branches-container.tsx  # Worktrees 标签页与 + 按钮
app/src/lib/stores/helpers/branch-pruner.ts   # 修剪时排除 worktree 已检出分支
app/styles/ui/_worktrees.scss        # worktree 相关样式
```

**Git 层**（`worktree.ts`）

- `getWorktrees`：解析 `git worktree list --porcelain`，必要时在 worktree 目录内 `rev-parse` 补全分支名。
- `getWorktreeCheckedOutBranches`：供分支修剪使用，收集所有 worktree 中检出的分支。
- `createWorktree` / `removeWorktree` / `lockWorktree` / `unlockWorktree` / `pruneWorktrees`：与 Git CLI 一一对应。

**UI 层**

- `WorktreesContainer`：加载列表、注册创建动作、弹出 Create / Delete / Details 对话框。
- `CreateWorktree` / `DeleteWorktree` / `WorktreeDetails`：三个弹窗组件。
- `WorktreeList` / `WorktreeListItem`：主 worktree 显示 **Main** 徽章，已锁定显示 **Locked**，主 worktree 不可删除。

### 要求与限制

- 需要 Git 2.5+（`git worktree` 子命令）。
- 同一分支不能同时在多个 worktree 中检出（Git 固有限制）；创建时若分支已被占用，Git 会返回错误并在对话框中展示。
- **Prune worktrees**（`git worktree prune`）已在底层实现，尚未暴露为独立 UI 操作。
- Worktree 标签页对任意 Git 仓库可用，不依赖 GitHub 远程（与 Pull Requests 标签不同）。

<picture>
  <source
    srcset="https://user-images.githubusercontent.com/634063/202742848-63fa1488-6254-49b5-af7c-96a6b50ea8af.png"
    media="(prefers-color-scheme: dark)"
  />
  <img
    width="1072"
    src="https://user-images.githubusercontent.com/634063/202742985-bb3b3b94-8aca-404a-8d8a-fd6a6f030672.png"
    alt="A screenshot of the GitHub Desktop application showing changes being viewed and committed with two attributed co-authors"
  />
</picture>

## Where can I get it?

Download the official installer for your operating system:

 - [macOS](https://central.github.com/deployments/desktop/desktop/latest/darwin)
 - [macOS (Apple silicon)](https://central.github.com/deployments/desktop/desktop/latest/darwin-arm64)
 - [Windows](https://central.github.com/deployments/desktop/desktop/latest/win32)
 - [Windows machine-wide install](https://central.github.com/deployments/desktop/desktop/latest/win32?format=msi)

Linux is not officially supported; however, you can find installers created for Linux from a fork of GitHub Desktop in the [Community Releases](https://github.com/desktop/desktop#community-releases) section.

### Beta Channel

Want to test out new features and get fixes before everyone else? Install the
beta channel to get access to early builds of Desktop:

 - [macOS](https://central.github.com/deployments/desktop/desktop/latest/darwin?env=beta)
 - [macOS (Apple silicon)](https://central.github.com/deployments/desktop/desktop/latest/darwin-arm64?env=beta)
 - [Windows](https://central.github.com/deployments/desktop/desktop/latest/win32?env=beta)
 - [Windows (ARM64)](https://central.github.com/deployments/desktop/desktop/latest/win32-arm64?env=beta)

The release notes for the latest beta versions are available [here](https://desktop.github.com/release-notes/?env=beta).

### Past Releases
You can find past releases at https://desktop.githubusercontent.com. After installation of a past version, the auto update functionality will attempt to download the latest version. 

### Community Releases

There are several community-supported package managers that can be used to
install GitHub Desktop:
 - Windows users can install using [winget](https://docs.microsoft.com/en-us/windows/package-manager/winget/) `c:\> winget install github-desktop` or [Chocolatey](https://chocolatey.org/) `c:\> choco install github-desktop`
 - macOS users can install using [Homebrew](https://brew.sh/) package manager:
      `$ brew install --cask github`

Installers for various Linux distributions can be found on the
[`shiftkey/desktop`](https://github.com/shiftkey/desktop) fork.

## Is GitHub Desktop right for me? What are the primary areas of focus?

[This document](https://github.com/desktop/desktop/blob/development/docs/process/what-is-desktop.md) describes the focus of GitHub Desktop and who the product is most useful for.

## I have a problem with GitHub Desktop

Note: The [GitHub Desktop Code of Conduct](https://github.com/desktop/desktop/blob/development/CODE_OF_CONDUCT.md) applies in all interactions relating to the GitHub Desktop project.

First, please search the [open issues](https://github.com/desktop/desktop/issues?q=is%3Aopen)
and [closed issues](https://github.com/desktop/desktop/issues?q=is%3Aclosed)
to see if your issue hasn't already been reported (it may also be fixed).

There is also a list of [known issues](https://github.com/desktop/desktop/blob/development/docs/known-issues.md)
that are being tracked against Desktop, and some of these issues have workarounds.

If you can't find an issue that matches what you're seeing, open a [new issue](https://github.com/desktop/desktop/issues/new/choose),
choose the right template and provide us with enough information to investigate
further.

## The issue I reported isn't fixed yet. What can I do?

If nobody has responded to your issue in a few days, you're welcome to respond to it with a friendly ping in the issue. Please do not respond more than a second time if nobody has responded. The GitHub Desktop maintainers are constrained in time and resources, and diagnosing individual configurations can be difficult and time consuming. While we'll try to at least get you pointed in the right direction, we can't guarantee we'll be able to dig too deeply into any one person's issue.

## How can I contribute to GitHub Desktop?

The [CONTRIBUTING.md](./.github/CONTRIBUTING.md) document will help you get setup and
familiar with the source. The [documentation](docs/) folder also contains more
resources relevant to the project.

If you're looking for something to work on, check out the [help wanted](https://github.com/desktop/desktop/issues?q=is%3Aissue+is%3Aopen+label%3A%22help%20wanted%22) label.

## Building Desktop

To setup your development environment for building Desktop, check out: [`setup.md`](./docs/contributing/setup.md).

## More Resources

See [desktop.github.com](https://desktop.github.com) for more product-oriented
information about GitHub Desktop.

See our [getting started documentation](https://docs.github.com/en/desktop/overview/getting-started-with-github-desktop) for more information on how to set up, authenticate, and configure GitHub Desktop.

## License

**[MIT](LICENSE)**

The MIT license grant is not for GitHub's trademarks, which include the logo
designs. GitHub reserves all trademark and copyright rights in and to all
GitHub trademarks. GitHub's logos include, for instance, the stylized
Invertocat designs that include "logo" in the file title in the following
folder: [logos](app/static/logos).

GitHub® and its stylized versions and the Invertocat mark are GitHub's
Trademarks or registered Trademarks. When using GitHub's logos, be sure to
follow the GitHub [logo guidelines](https://github.com/logos).
