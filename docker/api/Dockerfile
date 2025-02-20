# Base image with Python
FROM python:3.11-bullseye AS base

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
RUN apt-get update && \
  apt-get -y install --no-install-recommends \
    locales \
    git \
    unzip \
    libpq-dev \
    build-essential \
    curl && \
  locale-gen en_US.UTF-8 && \
  localedef -f UTF-8 -i en_US en_US.UTF-8 && \
  groupadd --gid $GID djangouser && \
  useradd --uid $UID --gid $GID -m djangouser && \
  chown djangouser:djangouser /workspace && \
  apt-get clean && rm -rf /var/lib/apt/lists/*

# Install Poetry
RUN curl -sSL https://install.python-poetry.org | python3 -

# Add Poetry to PATH
ENV PATH="${POETRY_HOME}/bin:${PATH}"

# Set up virtual environment inside project
RUN poetry config virtualenvs.in-project true

# Switch to non-root user
USER djangouser

# Copy dependency files for cache efficiency
COPY --chown=djangouser:djangouser ./backend/pyproject.toml ./backend/poetry.lock /workspace/backend/
COPY --chown=djangouser:djangouser ./backend /workspace/backend

RUN poetry install --no-root --no-dev

# Development stage
FROM base AS development
COPY ./docker/django/django.development.env /workspace/.env
USER djangouser
RUN poetry install

# Deployment stage
FROM base AS deploy
COPY ./docker/django/django.deploy.env /workspace/.env
COPY --chown=djangouser:djangouser ./src /workspace

USER djangouser

# Install project dependencies
RUN poetry install --no-dev && \
  poetry run python manage.py collectstatic --noinput && \
  poetry run python manage.py migrate && \
  chown -R djangouser:djangouser /workspace/static /workspace/media