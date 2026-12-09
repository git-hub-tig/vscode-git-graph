/**
 * Invoked by Git as the `GIT_EDITOR` for the interactive rebases started by
 * `DataSource.editCommitMessage()` (for non-HEAD commits) and `DataSource.combineCommits()`.
 *
 * Git passes the path of the commit message file to be edited as the only argument (used for
 * both the `reword` step, and the combined commit message when squashing). The new message was
 * already collected from the user before the rebase started, so this simply writes it to the
 * file Git provides and exits - no interactive editor is opened.
 *
 * The message is passed via `GIT_GRAPH_REBASE_MESSAGE` (rather than a command-line argument) to
 * avoid shell-quoting the message when Git invokes this script.
 */

import * as fs from 'fs';

const messageFilePath = process.argv[2];
const message = process.env.GIT_GRAPH_REBASE_MESSAGE;

if (!messageFilePath || typeof message !== 'string') {
	process.stderr.write('git-graph rebase message editor: missing GIT_GRAPH_REBASE_MESSAGE environment variable.\n');
	process.exit(1);
}

fs.writeFileSync(messageFilePath, message);
