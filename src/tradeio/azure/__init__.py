"""Azure adapters.

Each module exposes either a real Azure client (when env is configured) or an
in-memory stub with the same surface. Service-layer code imports from here
without knowing which is in use.
"""
