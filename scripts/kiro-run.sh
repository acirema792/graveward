#!/usr/bin/env bash
# How every headless Kiro run in .kiro/logs/ was launched (reconstructed into one script after the fact;
# during the build the same command was typed inline). Usage:
#   scripts/kiro-run.sh <prompt-file> <log-file> [model] [extra kiro-cli flags...]
# e.g. scripts/kiro-run.sh .kiro/logs/prompt-r2-E.txt .kiro/logs/run-r2-E.log claude-sonnet-5.5
#      scripts/kiro-run.sh .kiro/logs/prompt-01-spec-core.txt .kiro/logs/run-01-spec-core.log auto --mode spec
set -u
prompt_file="$1"; log_file="$2"; model="${3:-auto}"; shift $(( $# < 3 ? $# : 3 ))
model_flag=(); [ "$model" != "auto" ] && model_flag=(--model "$model")
( time kiro-cli chat --v3 --no-interactive --trust-all-tools --trust-workspace "${model_flag[@]}" "$@" "$(cat "$prompt_file")" ) >> "$log_file" 2>&1
echo "EXIT $?" >> "$log_file"
