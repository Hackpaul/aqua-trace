"""Shared launcher for the synthetic dashboard."""
import argparse
import hashlib
import shutil
import socket
import subprocess
import sys
import tempfile
from pathlib import Path

from generate_demo import generate

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"


def tool(name):
    exe = shutil.which(name)
    if not exe:
        raise SystemExit(f"Install {name} and reopen the terminal. See README.md.")
    return exe


def version(exe):
    text = subprocess.check_output([exe, "--version"], text=True).strip()
    print(exe, text)
    return tuple(map(int, text.lstrip("v").split(".")))


def free_port():
    for port in range(5173, 5200):
        with socket.socket() as sock:
            try:
                sock.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    raise SystemExit("Ports 5173–5199 are busy. Stop a previous preview and retry.")


def fixtures():
    with tempfile.TemporaryDirectory() as temp:
        base = Path(temp)
        generate(base)
        for path in base.rglob("*"):
            if path.is_file():
                target = WEB / "public/data" / path.relative_to(base)
                if target.exists() and target.read_bytes() != path.read_bytes():
                    raise SystemExit(f"Modified demo file preserved: {target}. Back it up and restore the fixture.")
                if not target.exists():
                    target.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copyfile(path, target)


def main():
    parser = argparse.ArgumentParser()
    modes = parser.add_mutually_exclusive_group()
    for name in ("check", "preview", "smoke"):
        modes.add_argument("--" + name, action="store_true")
    args = parser.parse_args()
    if not (3, 12) <= sys.version_info < (3, 16):
        raise SystemExit("Select Python 3.12–3.15. See README.md.")
    node, npm = tool("node"), tool("npm")
    if not (22, 12) <= version(node) < (23,) or version(npm)[0] != 10:
        raise SystemExit("Select Node 22.12+ within 22.x and npm 10.")
    fixtures()
    stamp = WEB / "node_modules/.aquatrace"
    digest = hashlib.sha256((WEB / "package-lock.json").read_bytes()).hexdigest()
    if not stamp.exists() or stamp.read_text() != digest:
        subprocess.run([npm, "ci", "--no-audit", "--no-fund"], cwd=WEB, check=True)
        stamp.write_text(digest)
    if args.check or args.preview:
        subprocess.run([npm, "run", "build"], cwd=WEB, check=True)
    if not args.check:
        port = free_port()
        if port != 5173:
            print("Port 5173 busy. Using", port)
        mode = "preview" if args.preview else "smoke" if args.smoke else "dev"
        subprocess.run([node, "serve.mjs", mode, str(port)], cwd=WEB, check=True)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("Stopped AquaTrace.")
    except subprocess.CalledProcessError as error:
        sys.exit(f"Failed: {error.cmd}. Check the output above and README.md.")
