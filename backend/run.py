"""Development launcher: ``python run.py``.

On Windows, Python's multiprocessing uses the "spawn" start method, which
re-imports the entry module in each child process. The ``uvicorn`` console
script has no ``if __name__ == "__main__"`` guard, so ``uvicorn main:app
--reload`` can recursively try to start servers and crash.

Running auto-reload through this guarded launcher avoids that entirely:
the reloader re-imports *this* file as ``__mp_main__``, the guard below is
skipped, and only the real worker starts.

Usage:
    python run.py
"""
from __future__ import annotations

import uvicorn

from config import get_settings

if __name__ == "__main__":
    settings = get_settings()
    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
        log_level=settings.log_level.lower(),
    )
