#!/bin/bash
# Checks the hook rewrites without running anything. `bash test/run.sh`
cd "$(dirname "$0")/.." || exit 1
S=su; S=${S}do   # keep the word out of this file's own command lines
fail=0
pre() { local o; o=$(jq -n --arg c "$1" '{tool_input:{command:$c}}' | bin/smooth-shell pre-bash); [ -n "$o" ] || { echo "(unchanged)"; return; }; jq -r '.hookSpecificOutput.updatedInput.command' <<<"$o" | sed 's/^export SUDO_ASKPASS="[^"]*" SMOOTH_SHELL_SUDO_WHAT=[^;]*; //; s#"[^"]*/bin/in-terminal"#in-terminal#'; }
check() { got=$(pre "$1"); if [ "$got" = "$2" ]; then echo "ok    $1"; else echo "FAIL  $1"; echo "      want: $2"; echo "      got:  $got"; fail=1; fi; }
check "$S du -sh /var"                 "$S -A du -sh /var"
check "ls && $S mdutil -s /"           "ls && $S -A mdutil -s /"
check "echo \"a && $S b\""             "(unchanged)"
check "grep $S /etc/hosts"             "(unchanged)"
check "git commit -m 'x; $S y'"        "(unchanged)"
check "echo \$($S whoami)"             "echo \$($S -A whoami)"
check "FOO=1 $S env"                   "FOO=1 $S -A env"
check "$S -n true"                     "(unchanged)"
check "(cd /tmp; $S ls)"               "(cd /tmp; $S -A ls)"
check "pseudo ls"                      "(unchanged)"
check "gh auth login"                  "in-terminal gh\\ auth\\ login"
check "docker login --password-stdin"  "(unchanged)"
check "gh auth login | cat"            "(unchanged)"
check "ls"                             "(unchanged)"
out=$(printf '%s' '{"hook_event_name":"PostToolUseFailure","tool_input":{"command":"x"},"error":"sudo: a terminal is required to read the password"}' | bin/smooth-shell post-bash)
[ -n "$out" ] && echo "ok    failure hint on 'a terminal is required'" || { echo "FAIL  failure hint"; fail=1; }
out=$(printf '%s' '{"hook_event_name":"PostToolUseFailure","tool_input":{"command":"x"},"error":"file not found"}' | bin/smooth-shell post-bash)
[ -z "$out" ] && echo "ok    no hint on an unrelated failure" || { echo "FAIL  hint on unrelated failure"; fail=1; }
exit $fail
