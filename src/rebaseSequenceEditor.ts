/**
 * Invoked by Git as the `GIT_SEQUENCE_EDITOR` for the interactive rebases started by
 * `DataSource.editCommitMessage()` (for non-HEAD commits) and `DataSource.combineCommits()`.
 *
 * Git generates the rebase todo list (oldest commit first) and passes its path as the only
 * argument. This rewrites the `pick` line(s) in place, based on the `GIT_GRAPH_REBASE_*`
 * environment variables `DataSource` sets on the spawned process, and exits.
 *
 * The oldest commit in the todo list (index 0) is always the one being acted on:
 * - `reword`: mark it `reword`.
 * - `combine`: leave it `pick` (it becomes the base of the combined commit), and mark the
 *   next `GIT_GRAPH_REBASE_SQUASH_COUNT` commits as `squash` into it.
 */

import * as fs from 'fs';

const todoFilePath = process.argv[2];
const action = process.env.GIT_GRAPH_REBASE_ACTION;
const squashCount = parseInt(process.env.GIT_GRAPH_REBASE_SQUASH_COUNT || '0', 10);

if (!todoFilePath || (action !== 'reword' && action !== 'combine')) {
	process.stderr.write('git-graph rebase sequence editor: missing or invalid GIT_GRAPH_REBASE_* environment variables.\n');
	process.exit(1);
}

const lines = fs.readFileSync(todoFilePath, 'utf8').split(/\r?\n/);
let pickIndex = 0;

for (let i = 0; i < lines.length; i++) {
	if (!/^pick\s/.test(lines[i])) continue;

	if (action === 'reword' && pickIndex === 0) {
		lines[i] = lines[i].replace(/^pick/, 'reword');
	} else if (action === 'combine' && pickIndex >= 1 && pickIndex <= squashCount) {
		lines[i] = lines[i].replace(/^pick/, 'squash');
	}
	pickIndex++;
}

fs.writeFileSync(todoFilePath, lines.join('\n'));
