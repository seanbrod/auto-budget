#!/usr/bin/env python3
"""Run the existing backend tests without live AWS or Plaid access."""

import os
import sys
from pathlib import Path

NETWORK_EVENTS = {
    "socket.connect",
    "socket.getaddrinfo",
    "socket.gethostbyaddr",
    "socket.gethostbyname",
    "socket.gethostbyname_ex",
    "socket.getnameinfo",
    "socket.sendto",
}


def block_network(event, _args):
    if event in NETWORK_EVENTS:
        raise RuntimeError(f"Network blocked during local verification ({event})")


if __name__ == "__main__":
    backend = Path(__file__).resolve().parents[4] / "backend"
    os.chdir(backend)
    sys.path.insert(0, str(backend))
    for key in tuple(os.environ):
        if key.startswith(("AWS_", "PLAID_")):
            del os.environ[key]
    os.environ.update(
        AWS_ACCESS_KEY_ID="synthetic",
        AWS_SECRET_ACCESS_KEY="synthetic",
        AWS_DEFAULT_REGION="us-east-1",
        AWS_CONFIG_FILE=os.devnull,
        AWS_SHARED_CREDENTIALS_FILE=os.devnull,
        AWS_EC2_METADATA_DISABLED="true",
        PYTEST_DISABLE_PLUGIN_AUTOLOAD="1",
    )
    sys.addaudithook(block_network)

    import pytest

    raise SystemExit(pytest.main(["-q", "-p", "no:cacheprovider", *sys.argv[1:]]))
