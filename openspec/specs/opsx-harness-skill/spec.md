# opsx-harness-skill Specification

## Purpose

Define `/opsx:harness` behavior for running project-local validation delegates after OpenSpec verification and before archive.

## Requirements

### Requirement: OPSX Harness Skill

The system SHALL provide an `/opsx:harness` skill that runs project-local lint and harness delegates for a selected change.

#### Scenario: Skill invocation

- **WHEN** user invokes `/opsx:harness <change-name>`
- **THEN** agent selects the specified change
- **AND** loads change status using `openspec status --change "<change-name>" --json`
- **AND** loads implementation context using `openspec instructions apply --change "<change-name>" --json`

#### Scenario: Change inference

- **WHEN** user invokes `/opsx:harness` without a change name
- **THEN** agent infers the change from conversation context or available changes when unambiguous
- **AND** asks the user to choose when the change cannot be determined safely

#### Scenario: Workspace planning guard

- **WHEN** status reports `actionContext.mode: "workspace-planning"`
- **THEN** agent stops harness execution
- **AND** reports that full workspace harness execution is not supported

### Requirement: Delegate Discovery

The skill SHALL discover project-local validation delegates before execution.

#### Scenario: Delegate skills are available

- **WHEN** `ct-linter` or `ct-harness` is available in the active skill list or project-local skill directories
- **THEN** agent records the available delegates
- **AND** runs available delegates in the defined order: `ct-linter`, then `ct-harness`

#### Scenario: Delegate skill is missing

- **WHEN** either `ct-linter` or `ct-harness` cannot be found
- **THEN** agent skips that delegate
- **AND** reports the skip reason
- **AND** does not fail solely because a delegate is missing

#### Scenario: No delegates are available

- **WHEN** neither `ct-linter` nor `ct-harness` can be found
- **THEN** agent reports that no project-local harness delegates are installed
- **AND** exits without running validation commands

### Requirement: Delegate Execution

The skill SHALL preserve each delegate skill's execution, troubleshooting, and cleanup flow.

#### Scenario: Running the linter delegate

- **WHEN** `ct-linter` is available
- **THEN** agent invokes the `ct-linter` skill flow using the selected change context
- **AND** follows that skill's documented troubleshooting and reporting behavior

#### Scenario: Running the harness delegate

- **WHEN** `ct-harness` is available
- **THEN** agent invokes the `ct-harness` skill flow using the selected change context
- **AND** follows that skill's documented troubleshooting and reporting behavior

#### Scenario: Delegate failure is unresolved

- **WHEN** a delegate fails and its troubleshooting flow cannot resolve the issue
- **THEN** agent reports the unresolved failure to the user
- **AND** includes enough command output, artifact paths, or environment findings for follow-up

### Requirement: Harness Reporting

The skill SHALL summarize harness readiness without archiving the change.

#### Scenario: Execution summary

- **WHEN** harness execution completes
- **THEN** agent reports available delegates, skipped delegates, pass/fail/blocked status, key lint/build/test results, and relevant artifact paths
- **AND** states whether the change is ready for `/opsx:archive`

#### Scenario: Archive separation

- **WHEN** `/opsx:harness` completes successfully
- **THEN** agent SHALL NOT run `/opsx:archive`
- **AND** agent SHALL leave archive execution to an explicit user action
