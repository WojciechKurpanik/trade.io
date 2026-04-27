"""User / position / progress persistence.

`get_store()` returns a real Cosmos-backed implementation when configured, or
an in-memory dict-based stub otherwise. Keeps service code free of `if azure`
branches.
"""

from __future__ import annotations

import threading
from typing import Protocol

from ..config import get_settings


class Store(Protocol):
    def get(self, container: str, item_id: str) -> dict | None: ...
    def upsert(self, container: str, item: dict) -> dict: ...
    def delete(self, container: str, item_id: str) -> None: ...
    def query(self, container: str, predicate=None) -> list[dict]: ...


class _MemoryStore:
    """Dictionary-backed Store. Lives for the lifetime of the process."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._data: dict[str, dict[str, dict]] = {}

    def _bucket(self, container: str) -> dict[str, dict]:
        return self._data.setdefault(container, {})

    def get(self, container: str, item_id: str) -> dict | None:
        with self._lock:
            return self._bucket(container).get(item_id)

    def upsert(self, container: str, item: dict) -> dict:
        if "id" not in item:
            raise ValueError("item must include an 'id' key")
        with self._lock:
            self._bucket(container)[item["id"]] = dict(item)
            return item

    def delete(self, container: str, item_id: str) -> None:
        with self._lock:
            self._bucket(container).pop(item_id, None)

    def query(self, container: str, predicate=None) -> list[dict]:
        with self._lock:
            items = list(self._bucket(container).values())
        if predicate is None:
            return items
        return [i for i in items if predicate(i)]


class _CosmosStore:
    """Thin wrapper over azure-cosmos with a uniform Store surface."""

    def __init__(self) -> None:
        from azure.cosmos import CosmosClient

        s = get_settings()
        self._client = CosmosClient(s.azure_cosmos_endpoint, credential=s.azure_cosmos_key)
        self._db = self._client.get_database_client(s.azure_cosmos_database)
        self._containers: dict = {}

    def _container(self, name: str):
        if name not in self._containers:
            self._containers[name] = self._db.get_container_client(name)
        return self._containers[name]

    def get(self, container: str, item_id: str) -> dict | None:
        from azure.cosmos.exceptions import CosmosResourceNotFoundError

        try:
            # partition key = id is fine for this scaffold; revisit when scaling.
            return self._container(container).read_item(item=item_id, partition_key=item_id)
        except CosmosResourceNotFoundError:
            return None

    def upsert(self, container: str, item: dict) -> dict:
        return self._container(container).upsert_item(item)

    def delete(self, container: str, item_id: str) -> None:
        self._container(container).delete_item(item=item_id, partition_key=item_id)

    def query(self, container: str, predicate=None) -> list[dict]:
        items = list(
            self._container(container).query_items(
                query="SELECT * FROM c", enable_cross_partition_query=True
            )
        )
        if predicate is None:
            return items
        return [i for i in items if predicate(i)]


_singleton: Store | None = None


def get_store() -> Store:
    """Pick the right Store backend based on env. Memoized for the process."""
    global _singleton
    if _singleton is not None:
        return _singleton
    settings = get_settings()
    if settings.azure_cosmos_endpoint and settings.azure_cosmos_key:
        try:
            _singleton = _CosmosStore()
            return _singleton
        except Exception:
            # Misconfigured Azure creds should not knock the dev server over.
            pass
    _singleton = _MemoryStore()
    return _singleton
