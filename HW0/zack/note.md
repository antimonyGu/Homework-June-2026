<aside>

1. What is the difference between git fetch and git pull?   
Ans: git fetch downloads changes from the remote but doesn't touch your working directory or current branch. git pull does a fetch and immediately merges (or rebases) those changes into your current branch.
2. What is the difference between git merge and git rebase? Pro and Cons?   
Ans: 
git merge
Creates a new "merge commit" that ties together the histories of both branches. The original branch histories are preserved exactly as they happened.
      A---B---C  feature
     /         \
D---E---F---G---H  main (merge commit H)
Pros: Non-destructive — never rewrites history. Easy to undo. Makes it clear when branches were integrated.
Cons: Pollutes history with merge commits, especially in active repos. git log becomes a tangled web of branches that's hard to read.


git rebase
Moves (replays) your commits on top of another branch, rewriting them as if you had branched from there all along. The result is a linear history.
              A'--B'--C'  feature (rebased)
             /
D---E---F---G  main
Pros: Clean, linear history — much easier to follow with git log. Makes git bisect and code archaeology simpler.
Cons: Rewrites history — commit SHAs change. Never rebase commits that others have already pulled (the golden rule of rebasing). Conflicts must be resolved commit-by-commit, which can be tedious.

When to use which

Merge when integrating a long-lived branch back into main, or when preserving the true history of a feature matters.
Rebase to keep your local feature branch up-to-date with main before a PR, or when you want a clean linear history (common with git rebase -i for squashing commits before merging).

Many teams combine both: rebase locally to clean up, then merge (or squash-merge) into main.give me answer in markdown formatLoaded tools, created a file, read a fileLoaded tools, created a file, read a fileHere's your markdown file covering the full comparison — diagrams, pros/cons table, and usage guidance all included.Git merge vs rebaseDocument

3. How do you resolve merge conflicts in Git?   
Ans:  I will use `git rebase`.
4. What is the purpose of .gitignore?
Ans: A .gitignore file tells Git which files and directories to ignore — i.e., not track, stage, or include in commits.

5. How do you undo a commit that has already been pushed?  
Ans: Using `git reset` or `git revert`.
6. Can you give me some common git commands?   
Ans: `git status` and `git branch <name>`.
</aside>