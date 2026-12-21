import socket
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import setup


class SetupTests(unittest.TestCase):
    def test_missing(self):
        with patch.dict("os.environ", PATH=""), self.assertRaisesRegex(SystemExit, "Install"):
            setup.tool("missing-aquatrace-node")

    def test_busy(self):
        with socket.socket() as busy:
            try:
                busy.bind(("127.0.0.1", 5173))
            except OSError:
                pass
            self.assertNotEqual(setup.free_port(), 5173)
