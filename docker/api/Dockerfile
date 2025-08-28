# Base image with Python
FROM python:3.11-slim-bullseye AS base

WORKDIR /workspace

# Set environment variables
ENV TZ=UTC \
  LANG=en_US.UTF-8 \
  LC_ALL=en_US.UTF-8 \
  PIP_NO_CACHE_DIR=off \
  PIP_DISABLE_PIP_VERSION_CHECK=on \
  PIP_DEFAULT_TIMEOUT=100 \
  POETRY_VERSION=1.7.1 \
  POETRY_HOME="/opt/poetry" \
  POETRY_VIRTUALENVS_IN_PROJECT=false \
  POETRY_NO_INTERACTION=1

ARG UID=1000
ARG GID=1000

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    git \
    build-essential && \
    groupadd --gid $GID fastapi && \
    useradd --uid $UID --gid $GID -m fastapi && \
    chown fastapi:fastapi /workspace && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

# Install Poetry
RUN curl -sSL https://install.python-poetry.org | python3 -

# Add Poetry to PATH
ENV PATH="${POETRY_HOME}/bin:${PATH}"

# Copy dependency files first to leverage Docker cache
COPY --chown=fastapi:fastapi ./backend/pyproject.toml ./backend/poetry.lock* /workspace/backend/

# Switch to non-root user
USER fastapi

WORKDIR /workspace/backend

# Install dependencies without virtual environments
RUN poetry install --no-root --no-dev

# Copy application code
COPY --chown=fastapi:fastapi ./backend /workspace/backend

# Development stage
FROM base AS development
COPY ./docker/api/development.env /workspace/.env
USER fastapi
RUN poetry install

# Deployment stage
FROM base AS deploy
COPY ./docker/fastapi/fastapi.deploy.env /workspace/.env
COPY --chown=fastapi:fastapi ./src /workspace

USER fastapi

# Install project dependencies and remove dev dependencies
RUN poetry install --no-dev
