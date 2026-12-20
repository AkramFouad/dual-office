"""Real OpenCode, scripted loopback tool requests. No login or inference."""
import json
import os
import shutil
from pathlib import Path
import subprocess
import sys
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = Path(__file__).resolve().parents[1]
COMMAND = "echo office-test"
CALLS = [
    ("skill", {"name": "dual-office-phase-gate"}),
    ("bash", {"command": COMMAND, "description": "Print fixture label"}),
]


class Fixture(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["content-length"])))
        messages = body.get("messages", [])
        if not body.get("stream") or not any("office-confirm" in str(m) for m in messages):
            self.send_error(400)
            return
        if any("Dual-Office v4 | Mode:" in str(m) for m in messages):
            self.server.routed = True
        index = sum(m["role"] == "tool" for m in messages)
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.end_headers()

        def chunk(delta, finish=None):
            data = {"id": "sample", "model": "fixture", "object": "chat.completion.chunk",
                    "created": 1, "choices": [{"index": 0, "delta": delta, "finish_reason": finish}]}
            self.wfile.write(("data: " + json.dumps(data) + "\n\n").encode())

        if index < len(CALLS):
            name, args = CALLS[index]
            call = {"index": 0, "id": f"call{index}", "type": "function",
                    "function": {"name": name, "arguments": json.dumps(args)}}
            chunk({"role": "assistant", "tool_calls": [call]})
            chunk({}, "tool_calls")
        else:
            chunk({"role": "assistant", "content": "Done"})
            chunk({}, "stop")
        self.wfile.write(b"data: [DONE]\n\n")


def exercise(exe, root, port, restricted):
    project = root / ("restricted" if restricted else "control")
    project.mkdir()
    subprocess.run(["node", "scripts/setup.mjs", "--target", str(project),
                    "--host", "opencode", "--hooks"], cwd=ROOT, check=True,
                   stdout=subprocess.DEVNULL)
    env = {k: v for k, v in os.environ.items() if k.upper() in {
        "SYSTEMROOT", "SYSTEMDRIVE", "WINDIR", "PATHEXT", "COMSPEC", "PATH",
        "PROGRAMFILES", "PROGRAMFILES(X86)", "PROGRAMDATA", "PROCESSOR_ARCHITECTURE",
        "NUMBER_OF_PROCESSORS", "OS"}}
    for key in ("USERPROFILE", "HOME", "APPDATA", "LOCALAPPDATA", "XDG_CONFIG_HOME",
                "XDG_DATA_HOME", "XDG_STATE_HOME", "XDG_CACHE_HOME", "TEMP", "TMP"):
        folder = root / ("home" if key in ("HOME", "USERPROFILE") else key)
        folder.mkdir(exist_ok=True)
        env[key] = str(folder)
    env.update(OPENCODE_DISABLE_AUTOUPDATE="1", OPENCODE_DISABLE_MODELS_FETCH="1",
               OPENCODE_DISABLE_LSP_DOWNLOAD="1", OPENCODE_DISABLE_SHARE="1",
               HTTP_PROXY="http://127.0.0.1:1", HTTPS_PROXY="http://127.0.0.1:1",
               NO_PROXY="127.0.0.1,localhost", BUN_CONFIG_REGISTRY="http://127.0.0.1:1",
               NPM_CONFIG_FETCH_RETRIES="0", NO_COLOR="1")
    if restricted:
        env["DUAL_OFFICE_READONLY_DIR"] = str(project)
    config = {
        "enabled_providers": ["lab"], "model": "lab/fixture", "small_model": "lab/fixture",
        "share": "disabled", "autoupdate": False, "snapshot": False,
        "permission": {"*": "deny", "skill": "allow", "bash": {"*": "deny", COMMAND: "allow"}},
        "provider": {"lab": {
            "npm": "@ai-sdk/openai-compatible", "name": "Local fixture",
            "options": {"baseURL": f"http://127.0.0.1:{port}/v1", "apiKey": "local"},
            "models": {"fixture": {"name": "Fixture", "tool_call": True,
                                   "limit": {"context": 16384, "output": 512}}}}}}
    (project / "opencode.json").write_text(json.dumps(config), encoding="utf8")
    result = subprocess.run([exe, "run", "--format", "json", "--title", "Local review",
                             "--model", "lab/fixture"], cwd=project, env=env, check=False,
                            input="office-confirm", capture_output=True, encoding="utf8", timeout=90)
    if result.returncode:
        raise RuntimeError(result.stderr[-600:] + result.stdout[-400:])
    events = [json.loads(line) for line in result.stdout.splitlines() if line]
    if any(e["type"] == "error" for e in events):
        raise RuntimeError("OpenCode reported an error")
    skill, shell = [e["part"] for e in events if e["type"] == "tool_use"]
    if (skill["tool"] != "skill" or skill["state"]["status"] != "completed" or
            "dual-office-phase-gate" not in skill["state"]["output"]):
        detail = skill["state"].get("error", skill["state"].get("output", ""))[:300]
        raise RuntimeError(f"Review skill was not loaded ({skill['tool']}, {skill['state']['status']}): {detail}")
    state = shell["state"]
    if shell["tool"] != "bash" or state["input"]["command"] != COMMAND:
        raise RuntimeError("Unexpected shell request")
    if restricted:
        if state["status"] != "error" or "Advisory shell restricted" not in state.get("error", ""):
            raise RuntimeError("Read-only filter did not reject the harmless probe")
    elif state["status"] != "completed" or state["output"].strip() != "office-test":
        raise RuntimeError(f"Control failed: {state.get('error', '')[:300]}")
    print("PASS: skill loaded, shell", "blocked" if restricted else "allowed")


if __name__ == "__main__":
    if not shutil.which("rg"):
        raise RuntimeError("Offline skill discovery needs ripgrep (rg) on PATH")
    binary = str(Path(sys.argv[1]).resolve(strict=True))
    # Keep the client, its skill loader and Node on the same canonical path.
    with tempfile.TemporaryDirectory(prefix="office-test-", dir=os.getenv("RUNNER_TEMP")) as temp:
        with ThreadingHTTPServer(("127.0.0.1", 0), Fixture) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            try:
                for mode in (False, True):
                    server.routed = False
                    exercise(binary, Path(temp).resolve(strict=True), server.server_port, mode)
                    if not server.routed:
                        raise RuntimeError("Prompt did not reach the model with routing context")
            finally:
                server.shutdown()
