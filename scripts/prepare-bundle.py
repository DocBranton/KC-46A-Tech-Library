"""Stage a clean, committed synthetic-only app payload, independent of CI provider."""
import argparse
import hashlib
import json
import pathlib
import re
import subprocess
import tarfile
import io
import shutil

ROOT = pathlib.Path(__file__).resolve().parents[1]
STAGE = ROOT / "bundle-source"
FILES = {"app.yaml", "appkit-server.mjs", "server.js", "package.json", "package-lock.json", "requirements.txt"}
PREFIXES = ("client/", "lib/", "cgmkit/", "ui/")
CORPUS = "corpuses/Sample/"

def allowed(name):
    if name in FILES:
        return True
    if name.startswith(CORPUS):
        rest = name[len(CORPUS):]
        return rest in {"Manifest.txt", "Manifest-exc.txt", "Graphics/ICN-DEMO-001.svg"} or bool(re.fullmatch(r"(?:[A-Za-z0-9 _-]+/)*(?:DMC|PMC)-DEMO-[A-Za-z0-9_.-]+\.xml", rest))
    if not name.startswith(PREFIXES):
        return False
    parts = pathlib.PurePosixPath(name).parts
    if any(p.startswith(".") or p in {"node_modules", "__pycache__", "dist"} for p in parts):
        return False
    if name.startswith("ui/workspace/"):
        return False  # Vite output is rebuilt by the app runtime.
    if name.startswith("client/public/hero/"):
        return name.rsplit("/", 1)[-1] in {"kc46-hero.webp", "Logo.png", "usaf-horizontal-white.png"}
    return pathlib.PurePosixPath(name).suffix.lower() in {".js", ".mjs", ".cjs", ".ts", ".tsx", ".css", ".html", ".json", ".py", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".ico", ".woff", ".woff2"}

def git(*args):
    return subprocess.check_output(["git", "-C", str(ROOT), *args])

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--require-lock", action="store_true")
    args = parser.parse_args()
    commit = git("rev-parse", "HEAD").decode().strip()
    archive = git("archive", "--format=tar", commit)
    with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
        members = [m for m in tar if allowed(m.name) and not m.isdir()]
        names = {m.name for m in members}
        required = (FILES if args.require_lock else FILES - {"package-lock.json"}) | {"client/public/hero/kc46-hero.webp", "client/public/hero/Logo.png", "corpuses/Sample/Manifest.txt", "corpuses/Sample/Graphics/ICN-DEMO-001.svg"}
        missing = required - names
        if missing:
            raise SystemExit("Missing required payload files: " + ", ".join(sorted(missing)))
        if not any("/DMC-DEMO-" in n for n in names) or not any("/PMC-DEMO-" in n for n in names):
            raise SystemExit("Synthetic fixtures missing")
        if STAGE.is_symlink():
            raise SystemExit("Unsafe staging path")
        if STAGE.exists():
            shutil.rmtree(STAGE)
        app = STAGE / "app"
        app.mkdir(parents=True)
        manifest = {}
        for m in members:
            if not m.isfile() or ".." in pathlib.PurePosixPath(m.name).parts or pathlib.PurePosixPath(m.name).is_absolute():
                raise SystemExit("Unsafe archive member")
            data = tar.extractfile(m).read()
            dest = app / m.name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
            manifest[m.name] = hashlib.sha256(data).hexdigest()
        evidence = {"commit": commit, "lockfile_present": "package-lock.json" in names, "files": manifest}
        (STAGE / "manifest.json").write_text(json.dumps(evidence, indent=2, sort_keys=True) + "\n")
        print(f"Staged {len(manifest)} files from {commit}; lockfile={evidence['lockfile_present']}")

if __name__ == "__main__":
    main()
