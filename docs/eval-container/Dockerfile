# The image for `skill-hall eval --container`: caliper-eval and Claude Code, nothing of the user's.
#
#   docker build -t skill-hall-eval docs/eval-container/
#   skill-hall eval my.eval.yaml --container skill-hall-eval
#
# skill-hall checks the caliper-eval version inside the image before a run. Build again to update Claude Code; pass
# --build-arg CLAUDE_CODE_VERSION=<version> to pin it. Builds on amd64 and arm64.
FROM node:22-bookworm-slim

ARG CALIPER_EVAL_VERSION=0.26.0
ARG CLAUDE_CODE_VERSION=latest

# Tools a task's setup script commonly uses, and git for skills that caliper fetches from a repository.
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 python3-pip git ca-certificates curl jq ripgrep \
 && rm -rf /var/lib/apt/lists/*

RUN pip3 install --no-cache-dir --break-system-packages "caliper-eval==${CALIPER_EVAL_VERSION}" \
 && npm install -g --no-fund --no-audit "@anthropic-ai/claude-code@${CLAUDE_CODE_VERSION}" \
 && npm cache clean --force

# skill-hall runs the container as the user's own uid with HOME in the mounted scratch folder; no home is baked in.
ENV DISABLE_AUTOUPDATER=1 CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1
ENTRYPOINT []
CMD ["caliper", "--help"]
