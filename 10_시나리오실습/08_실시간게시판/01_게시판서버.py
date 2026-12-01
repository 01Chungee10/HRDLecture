#!/usr/bin/env python3
"""한 교실의 여러 브라우저를 연결하는 가상 교육 게시판. Python 표준 라이브러리만 사용.

python 01_게시판서버.py [--host 127.0.0.1] [--port 8777] [--data-dir PATH]
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import hmac
import io
import json
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import secrets
import sqlite3
import threading
import time
from urllib.parse import urlsplit

COURSE_ID = "SYN_COURSE_AI_LEADER_2027_01"
HERE = Path(__file__).resolve().parent


class Board:
    def __init__(self, data_dir, access_code):
        self.data_dir = Path(data_dir)
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.db = self.data_dir / "board.sqlite3"
        self.code_hash = hashlib.sha256(access_code.encode()).digest()
        self.sessions = {}
        self.failed = {}
        self.changed = threading.Condition(threading.RLock())
        with self.connect() as db:
            db.execute("CREATE TABLE IF NOT EXISTS posts (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT, session INTEGER, alias TEXT, body TEXT, reply TEXT DEFAULT '', created_at TEXT)")
        self.version = 1

    def connect(self):
        db = sqlite3.connect(self.db, timeout=10)
        db.row_factory = sqlite3.Row
        return db

    def snapshot(self):
        with self.connect() as db:
            posts = [dict(row) for row in db.execute("SELECT * FROM posts ORDER BY id DESC LIMIT 500")]
        return {"course_id": COURSE_ID, "version": self.version, "posts": posts,
                "scope": "이번 실습 교실에서 직접 작성한 기록입니다. 제공된 240명 가상 평가자료와 별개입니다."}

    def authenticate(self, header):
        cookie = SimpleCookie()
        try:
            cookie.load(header or "")
            token = cookie.get("hrd_board")
            token = token.value if token else ""
        except Exception:
            return None
        with self.changed:
            session = self.sessions.get(token)
            if session and session["expires"] > time.time():
                return session
        return None


class Handler(BaseHTTPRequestHandler):
    server_version = "HRDClassroom/1.0"

    @property
    def board(self):
        return self.server.board

    def log_message(self, format, *args):
        # Access codes, cookies and learner messages do not enter terminal logs.
        return

    def send(self, status, content, content_type="application/json; charset=utf-8", headers=None):
        if isinstance(content, (dict, list)):
            content = json.dumps(content, ensure_ascii=False).encode("utf-8")
        elif isinstance(content, str):
            content = content.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
        for name, value in (headers or {}).items():
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(content)

    def json_body(self):
        if self.headers.get("Content-Type", "").split(";")[0] != "application/json":
            raise ValueError("JSON 요청만 받을 수 있어요.")
        try:
            size = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            raise ValueError("요청 크기가 올바르지 않아요.")
        if not 1 <= size <= 16384:
            raise ValueError("한 번에 16KB 이하로 보내 주세요.")
        origin = self.headers.get("Origin")
        if origin and urlsplit(origin).netloc != self.headers.get("Host"):
            raise ValueError("게시판을 연 주소에서 다시 입력해 주세요.")
        body = json.loads(self.rfile.read(size).decode("utf-8"))
        if not isinstance(body, dict):
            raise ValueError("요청 형식을 확인해 주세요.")
        return body

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/":
            self.send(200, (HERE / "02_게시판화면.html").read_bytes(), "text/html; charset=utf-8")
            return
        if path not in {"/api/posts", "/api/events", "/api/export.csv"}:
            self.send(404, {"error": "이 주소는 제공하지 않아요."})
            return
        if not self.board.authenticate(self.headers.get("Cookie")):
            self.send(401, {"error": "강사가 알려 준 입장 코드로 먼저 들어와 주세요."})
            return
        if path == "/api/posts":
            self.send(200, self.board.snapshot())
        elif path == "/api/export.csv":
            out = io.StringIO(newline="")
            fields = ["course_id", "id", "kind", "session", "alias", "body", "reply", "created_at"]
            writer = csv.DictWriter(out, fieldnames=fields)
            writer.writeheader()
            for row in reversed(self.board.snapshot()["posts"]):
                row = {"course_id": COURSE_ID, **row}
                writer.writerow({k: "'" + v if isinstance(v, str) and v and v[:1] in "=+-@" else v for k, v in row.items()})
            self.send(200, ("\ufeff" + out.getvalue()).encode("utf-8"), "text/csv; charset=utf-8",
                      {"Content-Disposition": 'attachment; filename="hrd-board.csv"'})
        else:
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Accel-Buffering", "no")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.end_headers()
            seen = -1
            try:
                while self.board.authenticate(self.headers.get("Cookie")):
                    with self.board.changed:
                        if seen == self.board.version:
                            self.board.changed.wait(timeout=self.server.heartbeat_interval)
                        payload = self.board.snapshot() if seen != self.board.version else None
                        if payload is not None:
                            seen = payload["version"]
                    # A keep-alive comment does not fire EventSource.onmessage.
                    # Unchanged snapshots must not reset a learner's reply form.
                    packet = ("id: " + str(seen) + "\ndata: " + json.dumps(payload, ensure_ascii=False) + "\n\n") if payload is not None else ": keep-alive\n\n"
                    self.wfile.write(packet.encode("utf-8"))
                    self.wfile.flush()
            except (BrokenPipeError, ConnectionResetError, TimeoutError):
                pass
            self.close_connection = True

    def do_POST(self):
        path = urlsplit(self.path).path
        try:
            body = self.json_body()
            if path == "/api/session":
                now = time.time()
                peer = self.client_address[0]
                with self.board.changed:
                    times = [t for t in self.board.failed.get(peer, []) if now - t < 60]
                    if len(times) >= 10:
                        self.send(429, {"error": "입장 코드를 확인한 뒤 잠시 후 다시 시도해 주세요."})
                        return
                    supplied = hashlib.sha256(str(body.get("code", "")).encode()).digest()
                    if not hmac.compare_digest(supplied, self.board.code_hash):
                        self.board.failed[peer] = times + [now]
                        self.send(401, {"error": "입장 코드가 맞지 않아요. 강사에게 확인해 주세요."})
                        return
                    token = secrets.token_urlsafe(32)
                    self.board.sessions[token] = {"expires": now + 8 * 3600, "last_post": 0}
                secure = "; Secure" if self.headers.get("X-Forwarded-Proto") == "https" else ""
                self.send(200, {"ok": True}, headers={"Set-Cookie": "hrd_board=" + token + "; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800" + secure})
                return
            session = self.board.authenticate(self.headers.get("Cookie"))
            if not session:
                self.send(401, {"error": "입장 코드로 다시 들어와 주세요."})
                return
            if path not in {"/api/posts", "/api/reply"}:
                self.send(404, {"error": "이 주소는 제공하지 않아요."})
                return
            with self.board.changed:
                now = time.time()
                if now - session["last_post"] < 0.4:
                    self.send(429, {"error": "조금 뒤 다시 눌러 주세요."})
                    return
                with self.board.connect() as db:
                    if path == "/api/posts":
                        kind = body.get("kind")
                        number = body.get("session")
                        alias = str(body.get("alias", "")).strip()
                        content = str(body.get("body", "")).strip()
                        if kind not in {"question", "submission"} or type(number) is not int or not 1 <= number <= 4:
                            raise ValueError("질문/과제와 차시를 선택해 주세요.")
                        if not 1 <= len(alias) <= 24 or not 1 <= len(content) <= 2000:
                            raise ValueError("별칭은 24자, 내용은 2,000자 안에서 입력해 주세요.")
                        if db.execute("SELECT count(*) FROM posts").fetchone()[0] >= 500:
                            raise ValueError("이 교실의 500건을 먼저 내보내 주세요. 새 교실 폴더로 다시 시작할 수 있어요.")
                        cur = db.execute("INSERT INTO posts (kind,session,alias,body,created_at) VALUES (?,?,?,?,?)",
                                         (kind, number, alias, content, time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())))
                        post_id = cur.lastrowid
                    else:
                        post_id = body.get("id")
                        reply = str(body.get("reply", "")).strip()
                        expected_reply = body.get("expected_reply")
                        if type(post_id) is not int or not 1 <= len(reply) <= 2000:
                            raise ValueError("답변을 1~2,000자로 입력해 주세요.")
                        if not isinstance(expected_reply, str) or len(expected_reply) > 2000:
                            raise ValueError("화면에서 현재 답변을 다시 확인한 뒤 보내 주세요.")
                        existing = db.execute("SELECT reply FROM posts WHERE id=?", (post_id,)).fetchone()
                        if existing is None:
                            raise ValueError("답변할 질문을 찾지 못했어요.")
                        if existing["reply"] != expected_reply:
                            self.send(409, {"error": "다른 참여자가 먼저 답변을 바꿨어요. 작성 중인 내용은 그대로 두고, 새 답변과 비교한 뒤 다시 공유해 주세요.",
                                            "current_reply": existing["reply"]})
                            return
                        cur = db.execute("UPDATE posts SET reply=? WHERE id=?", (reply, post_id))
                        if cur.rowcount != 1:
                            raise ValueError("답변할 질문을 찾지 못했어요.")
                session["last_post"] = now
                self.board.version += 1
                written_version = self.board.version
                self.board.changed.notify_all()
            self.send(201, {"ok": True, "id": post_id, "version": written_version})
        except (ValueError, TypeError, UnicodeDecodeError) as error:
            self.send(400, {"error": str(error)})


def make_server(host, port, data_dir, access_code, heartbeat_interval=15):
    server = ThreadingHTTPServer((host, port), Handler)
    server.daemon_threads = True
    server.heartbeat_interval = heartbeat_interval
    server.board = Board(data_dir, access_code)
    return server


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--host", choices=["127.0.0.1", "0.0.0.0"], default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8777)
    parser.add_argument("--data-dir", type=Path, default=HERE.parents[1] / "08_실습산출물" / "private" / "board")
    args = parser.parse_args()
    if not 1 <= args.port <= 65535:
        parser.error("포트는 1~65535 정수여야 합니다.")
    code = secrets.token_urlsafe(9)
    try:
        server = make_server(args.host, args.port, args.data_dir, code)
    except OSError as error:
        parser.exit(1, "서버를 열지 못했어요: " + str(error) + "\n")
    print("게시판 주소: http://127.0.0.1:" + str(args.port) + "/", flush=True)
    print("이번 교실 입장 코드: " + code, flush=True)
    if args.host == "0.0.0.0":
        print("다른 PC에서는 강사 PC의 사내망 IPv4 주소와 같은 포트를 사용해요. 사내망 연결 허용 여부를 먼저 확인해 주세요.", flush=True)
    print("가상 별칭과 실습 질문만 입력해 주세요. 종료는 Ctrl+C예요.", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
