"""The dev server: the built wiki (dist/) on 127.0.0.6:8741 (or argv[1]). It serves dist/ the way GitHub
Pages does (and builder/serve.mjs): /training-cave is training-cave.html, a folder URL its index.html, and a missing
file a 404. Pages and assets say no-store, so an edit shows on the next load; the pictures (LINKED) are checked by
ETag (their size and mtime), so a page seen before loads them as 304s, not again. Requests are served in parallel.

Auto rebuild: node builder/build.mjs runs at start and whenever articles/, builder/ or import/ changes, once they have
been still for REBUILD_SETTLE_SECONDS and no sooner than COOLDOWN_SECONDS after the last build. It writes only
the files that changed, once the whole site is made, so no page waits for a build, and dist/ always works.
Its output, or its error, is printed here; a build that fails leaves dist/ alone, and every page shows the error over
its bottom.

Hot reload: each .html page is served with a small script added before </body> (only here: the built pages have
none). The script polls /__livereload, which answers a checksum of dist/, and reloads the page when it changes, at
most once per COOLDOWN_SECONDS. So after a build (this server's or one by hand), the open pages reload once, if the
build changed what they show. The
checksum is remade once dist/ has been still for SETTLE_SECONDS after a change, so a build under way is not reloaded
half-written. Windows reports the changes (ReadDirectoryChangesW on the repo, a thread asleep in the kernel between
changes, whatever happens to dist/); off Windows it scans every POLL_SECONDS instead.

Self restart: this script only watches, and runs the server as its child (--child) in the same terminal. It starts it
again when dev.py is saved (code that does not compile is reported, and the running server stays) and when the server's
process ends: to restart it, end the process on the port.

usage: python -I builder/dev.py [port]   (from anywhere: it finds the repo from its own path)
       python -I builder/dev.py [port] --wait   wait until a dev server answers (at most WAIT_SECONDS), then exit:
                                                for whatever opens the page after it"""
import ctypes
import html
import http.server
import os
import socket
import subprocess
import sys
import threading
import time
import urllib.parse
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # the repo
SITE = os.path.join(ROOT, "dist")  # the build's output: what is served
BUILD_COMMAND = ["node", os.path.join(ROOT, "builder", "build.mjs")]
SOURCES = ("articles", "builder", "import")  # the folders the site is built from
NOT_SOURCES = ("dev.py", "serve.mjs", "__pycache__")  # in builder/, but no part of the build
# the pictures, served from the data dist/ has them from: {URL folder: its folder in import/<the newest version>/};
# compared by size and mtime, not read. The first that matches wins
IMPORT = os.path.join(ROOT, "import")
LINKED = {"images/skills/fx": "skills/fx", "images": "images"}
HOST = "127.0.0.6"
POLL_SECONDS = 2.0  # the fallback scan, without a change watcher
SETTLE_SECONDS = 1.0  # dist/ must be this long still before the checksum is remade
REBUILD_SETTLE_SECONDS = 1.0  # a build waits for the sources to be this long still
BUILD_TIMEOUT_SECONDS = 120
RESCAN_SECONDS = 30  # a scan anyway, should an event be lost
COOLDOWN_SECONDS = 5.0  # at least this long between two builds, and between two reloads of a page
WAIT_SECONDS = 15.0  # --wait gives up after this long
TYPES = {".html": "text/html; charset=utf-8", ".md": "text/markdown; charset=utf-8",
         ".txt": "text/plain; charset=utf-8", ".json": "application/json", ".css": "text/css",
         ".js": "text/javascript", ".mjs": "text/javascript", ".png": "image/png", ".webp": "image/webp",
         ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".xml": "application/xml"}
# the page's half of hot reload: a 404 means another server, and stops it
LIVERELOAD = ("<script>(() => { const born = Date.now(); let last = null, due = false; const tick = async () => { try {"
              " const answer = await fetch('/__livereload', { cache: 'no-store' }); if (answer.status === 404) {"
              " clearInterval(timer); return; } if (!answer.ok) return; const stamp = await answer.text();"
              " if (last === null) { last = stamp; return; }"
              " if (stamp !== last && !due) { due = true; setTimeout(() => location.reload(),"
              f" Math.max(0, born + {int(COOLDOWN_SECONDS * 1000)} - Date.now()));"
              " } } catch {} };"
              " const timer = setInterval(tick, 500);"
              " document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); }); })();"
              "</script>").encode()

stamp = "0"  # the checksum of dist/: what /__livereload answers
changed = threading.Event()  # set by the change watcher when something under dist/ changed
stale = threading.Event()  # set by the change watcher when a source of the site changed
NAME = "dev.py"  # this file, in what it prints
FAILED_SECONDS = 3  # a server that ends sooner than this after its start failed: it is not started over and over


def compiles():
    """Whether this file's code, as saved now, compiles; says why when it does not."""
    try:
        with open(os.path.abspath(__file__), encoding="utf-8") as handle:
            compile(handle.read(), __file__, "exec")
        return True
    except (OSError, SyntaxError, ValueError) as error:
        print(f"{NAME} changed but does not compile, the running server stays: {error}", flush=True)
        return False


def supervise():
    """Run the server (this file, --child) in this console, and again when this file is saved (once it compiles) or the
    server's process ends, so ending the process on the port restarts it. A server that ends by itself (code 0, as by
    ctrl-c) is not started again; one that ends within FAILED_SECONDS (the port taken) waits for this file to change."""
    me = os.path.abspath(__file__)
    command = [sys.executable, "-I", me, *sys.argv[1:], "--child"]
    seen = os.stat(me).st_mtime_ns
    while True:
        began, child = time.monotonic(), subprocess.Popen(command)
        try:
            while child.poll() is None:
                time.sleep(0.5)
                if os.stat(me).st_mtime_ns != seen:
                    seen = os.stat(me).st_mtime_ns
                    if compiles():
                        print(f"{NAME} changed: restarting", flush=True)
                        child.terminate()
                        child.wait()
                        began = 0.0
            if child.returncode == 0:
                return 0
            if time.monotonic() - began < FAILED_SECONDS:
                print(f"the server ended at once (code {child.returncode}): waiting for {NAME} to change", flush=True)
                while os.stat(me).st_mtime_ns == seen:
                    time.sleep(0.5)
                seen = os.stat(me).st_mtime_ns
            elif began:
                print(f"the server ended (code {child.returncode}): starting it again", flush=True)
        except KeyboardInterrupt:
            child.wait()
            return 0


def end_children_with_me():
    """Put this process in a job Windows ends with it, so a build under way never outlives a server that was stopped."""
    if os.name != "nt":
        return
    k32 = ctypes.WinDLL("kernel32", use_last_error=True)
    k32.CreateJobObjectW.restype = k32.GetCurrentProcess.restype = ctypes.c_void_p
    k32.CreateJobObjectW.argtypes = [ctypes.c_void_p, ctypes.c_wchar_p]
    k32.SetInformationJobObject.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_void_p, ctypes.c_uint32]
    k32.AssignProcessToJobObject.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
    job = k32.CreateJobObjectW(None, None)  # its handle stays open, never closed, until this process ends
    # JOBOBJECT_EXTENDED_LIMIT_INFORMATION (9), 144 bytes: LimitFlags at 16, KILL_ON_JOB_CLOSE
    limits = ctypes.create_string_buffer(144)
    ctypes.c_uint32.from_buffer(limits, 16).value = 0x2000
    if job and k32.SetInformationJobObject(job, 9, limits, len(limits)):
        k32.AssignProcessToJobObject(job, k32.GetCurrentProcess())


build_error = ""  # what the last build printed if it failed


def linked_folders():
    """LINKED as {URL folder: its folder on the disk}, in import/'s newest version (the one the build shows)."""
    versions = [name for name in os.listdir(IMPORT) if name[0].isdigit()] if os.path.isdir(IMPORT) else []
    if not versions:
        return {}
    newest = max(versions, key=lambda name: [int(part) for part in name.split(".")])
    return {url: os.path.join(IMPORT, newest, *folder.split("/")) for url, folder in LINKED.items()}


def site_stamp():
    """A checksum of what is served: dist/'s pages and assets by content (a build may rewrite them unchanged), the
    LINKED pictures by size and mtime. It moves only when what the pages show did."""
    crc = 0
    for url, root, by_content in [("", SITE, True), *((url, root, False) for url, root in linked_folders().items())]:
        for folder, dirs, files in os.walk(root):
            if folder == SITE and "images" in dirs:
                dirs.remove("images")  # LINKED has them
            dirs.sort()
            for name in sorted(files):
                file = os.path.join(folder, name)
                try:
                    if by_content:
                        with open(file, "rb") as handle:
                            part = handle.read()
                    else:
                        stat = os.stat(file)
                        part = f"{stat.st_size}:{stat.st_mtime_ns}".encode()
                except OSError:
                    continue  # gone between the walk and the read: absent
                crc = zlib.crc32(part, zlib.crc32(f"{url}/{os.path.relpath(file, root)}".encode(), crc))
    return str(crc)


def is_source(path):
    """Whether a path (relative to the repo) is a file the site is built from."""
    parts = path.replace("\\", "/").split("/")
    return len(parts) > 1 and parts[0] in SOURCES and not set(NOT_SOURCES).intersection(parts)


def notice(path):
    """A changed path (relative to the repo)."""
    if path.replace("\\", "/").split("/")[0] == "dist":
        changed.set()
    elif is_source(path):
        stale.set()


def notice_all():
    """Something changed, no names: everything may have."""
    changed.set()
    stale.set()


def watch_root():
    """A thread asleep in ReadDirectoryChangesW on the repo (not on dist/, which a build deletes and makes again)
    until something changes, then notice() for each file that did. Returns False at once where that is not available
    (not Windows)."""
    if os.name != "nt":
        return False
    k32 = ctypes.WinDLL("kernel32", use_last_error=True)
    k32.CreateFileW.restype = ctypes.c_void_p
    k32.CreateFileW.argtypes = [ctypes.c_wchar_p, ctypes.c_uint32, ctypes.c_uint32, ctypes.c_void_p, ctypes.c_uint32,
                                ctypes.c_uint32, ctypes.c_void_p]
    k32.ReadDirectoryChangesW.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_uint32, ctypes.c_int,
                                          ctypes.c_uint32, ctypes.POINTER(ctypes.c_uint32), ctypes.c_void_p,
                                          ctypes.c_void_p]
    FILE_LIST_DIRECTORY, SHARE_ALL, OPEN_EXISTING, BACKUP_SEMANTICS = 1, 7, 3, 0x02000000
    NOTIFY = 0x1 | 0x2 | 0x8 | 0x10 | 0x100  # file name, dir name, size, last write, creation
    handle = k32.CreateFileW(ROOT, FILE_LIST_DIRECTORY, SHARE_ALL, None, OPEN_EXISTING, BACKUP_SEMANTICS, None)
    if not handle or handle == ctypes.c_void_p(-1).value:
        return False

    def run():
        buf = ctypes.create_string_buffer(64 * 1024)
        got = ctypes.c_uint32()
        while True:
            if not k32.ReadDirectoryChangesW(handle, buf, len(buf), True, NOTIFY, ctypes.byref(got), None, None):
                time.sleep(POLL_SECONDS)  # the handle broke: try again, as if all changed
                notice_all()
                continue
            if got.value == 0:  # the buffer overflowed: something changed, no names
                notice_all()
                continue
            off = 0
            while True:  # FILE_NOTIFY_INFORMATION: next offset, action, name length (bytes), name (UTF-16)
                nxt, _, size = ctypes.cast(ctypes.byref(buf, off), ctypes.POINTER(ctypes.c_uint32 * 3)).contents
                notice(ctypes.wstring_at(ctypes.byref(buf, off + 12), size // 2))
                if not nxt:
                    break
                off += nxt

    threading.Thread(target=run, daemon=True).start()
    return True


def restamp(polling):
    """Remake the checksum once dist/ has been still SETTLE_SECONDS after a change (or every POLL_SECONDS, with no
    watcher)."""
    global stamp
    while True:
        if polling:
            time.sleep(POLL_SECONDS)
        else:
            changed.wait(RESCAN_SECONDS)
            while changed.is_set():  # settle: wait out the rest of the build
                changed.clear()
                time.sleep(SETTLE_SECONDS)
        stamp = site_stamp()


def source_state():
    """The sources and their mtimes, for the fallback scan."""
    state = []
    for source in SOURCES:
        for folder, _, files in os.walk(os.path.join(ROOT, source)):
            for name in files:
                file = os.path.join(folder, name)
                if is_source(os.path.relpath(file, ROOT)):
                    try:
                        state.append((file, os.stat(file).st_mtime_ns))
                    except OSError:
                        pass  # gone between the walk and the stat: absent
    return sorted(state)


def wait_for_change(polling):
    """Returns once a source changed and all have been still REBUILD_SETTLE_SECONDS."""
    before = source_state() if polling else None
    while polling and not stale.is_set():
        time.sleep(POLL_SECONDS)
        if source_state() != before:
            stale.set()
    stale.wait()
    while stale.is_set():
        stale.clear()
        time.sleep(REBUILD_SETTLE_SECONDS)


def build():
    """Build dist/ and print how it went."""
    global build_error
    started = time.time()
    try:
        run = subprocess.run(BUILD_COMMAND, cwd=ROOT, capture_output=True, text=True, encoding="utf-8",
                             errors="replace", timeout=BUILD_TIMEOUT_SECONDS,
                             creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
        built, output = run.returncode == 0, (run.stdout + run.stderr).strip()
    except (OSError, subprocess.SubprocessError) as error:
        built, output = False, repr(error)
    build_error = "" if built else output
    status = "built" if built else "build FAILED (it runs again on the next change)"
    print(f"{status} in {time.time() - started:.1f} s: {output}", flush=True)


def rebuild(polling):
    """Build at start, then after each change to the sources."""
    while True:
        try:
            build()
        except Exception as error:  # one failed build must not end the rebuilds
            print(f"build crashed: {error!r}", flush=True)
        changed.set()  # look at dist/ again, whether or not the watcher saw the build
        time.sleep(COOLDOWN_SECONDS)
        wait_for_change(polling)


class Handler(http.server.BaseHTTPRequestHandler):
    def send(self, code, body, kind, tag=None):
        """tag: the file's ETag, for a picture (checked again on each load, a 304 when unchanged); none: no-store."""
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache" if tag else "no-store")
        if tag:
            self.send_header("ETag", tag)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def do_GET(self):
        page = urllib.parse.unquote(urllib.parse.urlsplit(self.path).path)
        if page == "/__livereload":
            self.send(200, stamp.encode(), "text/plain")
            return
        if page.endswith("/"):
            page += "index.html"
        rest, root = page.lstrip("/"), SITE
        linked = next(((url, folder) for url, folder in linked_folders().items() if rest.startswith(url + "/")), None)
        if linked:
            rest, root = rest[len(linked[0]) + 1:], linked[1]
        file = os.path.normpath(os.path.join(root, rest))
        if not file.startswith(root + os.sep):
            self.send(403, b"403", "text/plain")
            return
        tag = None
        if not os.path.isfile(file) and os.path.isfile(file + ".html"):
            file += ".html"
        try:
            if linked:  # by size and mtime, as site_stamp
                status = os.stat(file)
                tag = f'"{status.st_size:x}-{status.st_mtime_ns:x}"'
                if self.headers.get("If-None-Match") == tag:
                    self.send(304, b"", TYPES.get(os.path.splitext(file)[1].lower(), "application/octet-stream"),
                              tag)
                    return
            with open(file, "rb") as handle:
                body = handle.read()
        except OSError:  # missing, a folder, or not built
            body = None
        if body is None:  # with the script, so the page comes back once it is built
            message = f"<!DOCTYPE html><meta charset=\"utf-8\"><h1>404</h1><pre>{html.escape(build_error)}</pre>"
            self.send(404, message.encode() + LIVERELOAD, TYPES[".html"])
            return
        ext = os.path.splitext(file)[1].lower()
        if ext == ".html":
            at = body.rfind(b"</body>")
            body = body[:at] + LIVERELOAD + body[at:] if at >= 0 else body + LIVERELOAD
            if build_error:  # the last build failed: this page is the one before it, the error over it
                at = body.find(b"<body>") + len(b"<body>")
                style = ("position:fixed;z-index:1001;inset:auto 0 0;max-height:40vh;overflow:auto;margin:0;"
                         "padding:10px 18px;background:#3a1414;color:#f99;white-space:pre-wrap")
                banner = (f"<pre style=\"{style}\">build FAILED (this page is the last good build):\n"
                          f"{html.escape(build_error)}</pre>")
                body = body[:at] + banner.encode() + body[at:]
        self.send(200, body, TYPES.get(ext, "application/octet-stream"), tag)

    do_HEAD = do_GET

    def log_message(self, fmt, *args):
        if not self.path.startswith("/__livereload"):  # twice a second a tab: it would bury every other line
            super().log_message(fmt, *args)


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128  # the default 5 refuses connections when pages open together: a script then never loads


def wait_for_server(port):
    """Whether a dev server answers on port within WAIT_SECONDS."""
    deadline = time.time() + WAIT_SECONDS
    while time.time() < deadline:
        try:
            socket.create_connection((HOST, port), timeout=0.2).close()
            return True
        except OSError:
            time.sleep(0.1)
    return False


if __name__ == "__main__":
    # build errors name the game's text (→, ×): a console in another code page must not stop the rebuilds
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    numbers = [argument for argument in sys.argv[1:] if argument not in ("--wait", "--child")]
    port = int(numbers[0]) if numbers else 8741
    if "--wait" in sys.argv[1:]:
        sys.exit(0 if wait_for_server(port) else f"no dev server on http://{HOST}:{port}/ after {WAIT_SECONDS:g} s")
    if "--child" not in sys.argv[1:]:
        sys.exit(supervise())
    end_children_with_me()
    server = Server((HOST, port), Handler)
    stamp = site_stamp()
    watching = watch_root()
    threading.Thread(target=restamp, args=(not watching,), daemon=True).start()
    threading.Thread(target=rebuild, args=(not watching,), daemon=True).start()
    print(f"serving http://{HOST}:{port}/ (builds on change; hot reload; ctrl-c to stop)", flush=True)
    server.serve_forever()
