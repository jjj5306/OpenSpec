/**
 * Skill Template Workflow Modules
 */
import type { SkillTemplate, CommandTemplate } from '../types.js';

const harnessInstructions = `Run the project verification harness after /opsx:verify and before /opsx:archive.

This workflow is a thin OpenSpec wrapper. It does not implement project-specific
lint, build, or test logic. It delegates to project-local skills when they are
available, and it skips any missing delegate skill.

**Input**: Optionally specify a change name. If omitted, check if it can be inferred from conversation context. If vague or ambiguous you MUST prompt for available changes.

**Steps**

1. **Select the change**

   If a change name is provided, use it. Otherwise:
   - Infer from conversation context if the user mentioned a change
   - Auto-select if only one active change exists
   - If ambiguous, run \`openspec list --json\` to get available changes and use the **AskUserQuestion tool** to let the user select

   Always announce: "Using change: <name>" and how to override (e.g., \`/opsx:harness <other>\`).

2. **Check status to understand the planning scope**

   \`\`\`bash
   openspec status --change "<name>" --json
   \`\`\`

   Parse the JSON to understand:
   - \`schemaName\`: The workflow being used
   - \`planningHome\`, \`changeRoot\`, and \`actionContext\`: planning scope and edit constraints
   - Which artifacts exist for this change

   If status reports \`actionContext.mode: "workspace-planning"\`, explain that full workspace harness execution is not supported in this slice and STOP. Do not infer repo-local implementation ownership or edit linked repos.

3. **Load OpenSpec context**

   \`\`\`bash
   openspec instructions apply --change "<name>" --json
   \`\`\`

   Read the available context files listed in \`contextFiles\` so the delegated harness can be reported against the correct change.

4. **Discover delegate skills**

   Check whether each project-local delegate skill is available before trying to use it:
   - \`ct-linter\`
   - \`ct-harness\`

   Availability can be determined from the active agent's skill list or from project-local skill files such as:
   - \`.codex/skills/ct-linter/SKILL.md\`
   - \`.codex/skills/ct-harness/SKILL.md\`
   - \`.skilldocs/devtools/ct-linter/SKILL.md\`
   - \`.skilldocs/devtools/ct-harness/SKILL.md\`

   If a delegate skill is missing, skip that delegate and mention it in the final report. Do not fail the workflow solely because one or both delegate skills are missing.

5. **Run available delegates**

   If \`ct-linter\` is available, invoke the \`ct-linter\` skill first and follow its SKILL.md exactly.

   If \`ct-harness\` is available, invoke the \`ct-harness\` skill after linting and follow its SKILL.md exactly.

   If a delegate is available as a local SKILL.md file but not as an active skill tool, read that SKILL.md and execute its documented workflow directly.

   Preserve the delegates' own troubleshooting flow:
   - Let each delegate classify failures using its documented rules
   - Let each delegate attempt documented recovery steps
   - Do not bypass its cleanup or artifact handling
   - If a delegate cannot resolve the issue, report the unresolved blocker, relevant command/result, and recommended user action

6. **Report the result**

   Summarize:
   - Change name and schema
   - Which delegate skills were found, skipped, passed, failed, or blocked
   - Key lint/build/test results
   - Any report or result paths produced by delegates
   - Whether the change is ready for \`/opsx:archive\`

**Output On Success**

\`\`\`
## Harness Complete

**Change:** <change-name>
**Schema:** <schema-name>

### Delegates
- ct-linter: passed
- ct-harness: passed

Ready for /opsx:archive.
\`\`\`

**Output With Missing Delegates**

\`\`\`
## Harness Complete

**Change:** <change-name>
**Schema:** <schema-name>

### Delegates
- ct-linter: skipped (skill not found)
- ct-harness: passed

Archive readiness depends on the executed delegates above.
\`\`\`

**Output With Blockers**

\`\`\`
## Harness Blocked

**Change:** <change-name>
**Schema:** <schema-name>

### Delegates
- ct-linter: blocked
- ct-harness: not run

### Blocker
<delegate's unresolved issue and recommended user action>
\`\`\`

**Guardrails**
- Do not invent lint, build, or test commands when a delegate skill exists; defer to the delegate
- Skip missing delegate skills instead of attempting to recreate them
- Keep delegate troubleshooting and cleanup behavior intact
- Do not archive the change from this skill
- Do not edit implementation files unless a delegate explicitly instructs an allowed automated fix`;

export function getHarnessSkillTemplate(): SkillTemplate {
  return {
    name: 'openspec-harness',
    description: 'Run project-local verification harness delegates after verify and before archive. Uses ct-linter and ct-harness when available, skipping missing delegates.',
    instructions: harnessInstructions,
    license: 'MIT',
    compatibility: 'Requires openspec CLI and optional project-local harness skills.',
    metadata: { author: 'openspec', version: '1.0' },
  };
}

export function getOpsxHarnessCommandTemplate(): CommandTemplate {
  return {
    name: 'OPSX: Harness',
    description: 'Run project-local verification harness delegates before archiving',
    category: 'Workflow',
    tags: ['workflow', 'harness', 'verify'],
    content: harnessInstructions,
  };
}
