# Workforce desktop source

This directory is the development source for the locally installed Workforce application. The Electron package lives in `desktop/resources/app` and the LangGraph supervisor, validation tools, tests and dependency lock live in `engine`. The original Paperclip attribution is included.

The existing Windows installation lives at `checkout/ Workforce`. It owns the desktop shortcut, Electron runtime, Python virtual environment, run history, local provider selection and verification records. Windows Credential Manager owns credential material. Keep those machine-local items outside the repository.

Workforce execution uses a pinned, separate worktree so a running shift stays reproducible while this project is edited. The installed pin is managed by Workforce's verified-baseline gate. Import and independently approve a tested master revision before advancing that pin. Use the existing emergency-stop, provider and worker limits.
