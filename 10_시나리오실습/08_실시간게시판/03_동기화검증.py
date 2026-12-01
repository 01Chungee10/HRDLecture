#!/usr/bin/env python3
"""실제 HTTP/SSE 두 클라이언트·인증·재시작 검증. 임시 자료만 사용한다."""
from pathlib import Path
import http.client
import importlib.util
import json
import tempfile
import threading

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("classroom_board", HERE / "01_게시판서버.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


def main():
    with tempfile.TemporaryDirectory(prefix="hrd-board-test-") as temporary:
        server = module.make_server("127.0.0.1", 0, temporary, "TEST-CLASS-ONLY", heartbeat_interval=0.15)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        port = server.server_port

        def request(method, path, data=None, cookie=None, origin=None):
            connection = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
            headers = {"Content-Type": "application/json"}
            if cookie:
                headers["Cookie"] = cookie
            if origin:
                headers["Origin"] = origin
            connection.request(method, path, json.dumps(data).encode() if data is not None else None, headers)
            response = connection.getresponse()
            body = response.read()
            result = response.status, dict(response.getheaders()), body
            connection.close()
            return result

        def enter():
            status, headers, _ = request("POST", "/api/session", {"code": "TEST-CLASS-ONLY"})
            assert status == 200
            assert "HttpOnly" in headers["Set-Cookie"] and "SameSite=Strict" in headers["Set-Cookie"]
            return headers["Set-Cookie"].split(";")[0]

        def event(response):
            while True:
                line = response.readline()
                assert line, "SSE stream closed before event"
                if line.startswith(b"data: "):
                    return json.loads(line[6:])

        def heartbeat(response):
            while True:
                line = response.readline()
                assert line, "SSE stream closed before heartbeat"
                assert not line.startswith(b"data:"), "Unchanged heartbeat must not repaint reply forms"
                if line.startswith(b":"):
                    assert line.strip() == b": keep-alive"
                    return

        connections, responses = [], []
        try:
            assert request("GET", "/api/posts")[0] == 401
            assert request("POST", "/api/session", {"code": "wrong"})[0] == 401
            a, b, c = enter(), enter(), enter()
            assert len({a, b, c}) == 3
            assert request("POST", "/api/posts", {"body": "blocked"}, a, "http://untrusted.invalid")[0] == 400
            assert request("GET", "/../server.py", cookie=a)[0] == 404
            for cookie in (a, b):
                connection = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
                connection.request("GET", "/api/events", headers={"Cookie": cookie})
                response = connection.getresponse()
                assert response.status == 200
                assert event(response)["posts"] == []
                connections.append(connection)
                responses.append(response)
            for response in responses:
                heartbeat(response)
            status, _, raw = request("POST", "/api/posts", {"kind": "question", "session": 1, "alias": "가상 A", "body": "=가상 질문 <script> 실행 아님"}, a)
            assert status == 201
            post_id = json.loads(raw)["id"]
            first, second = [event(response) for response in responses]
            assert first == second and first["posts"][0]["id"] == post_id
            assert first["posts"][0]["reply"] == ""
            assert request("POST", "/api/reply", {"id": post_id, "reply": "가상 B의 답변", "expected_reply": ""}, b)[0] == 201
            first, second = [event(response) for response in responses]
            assert first == second and first["posts"][0]["reply"] == "가상 B의 답변"
            assert first["version"] > 1
            before_conflict = first["version"]
            status, _, raw = request("POST", "/api/reply", {"id": post_id, "reply": "다른 창에서 쓰던 초안", "expected_reply": ""}, c)
            assert status == 409 and json.loads(raw)["current_reply"] == "가상 B의 답변"
            snapshot = json.loads(request("GET", "/api/posts", cookie=a)[2])
            assert snapshot["version"] == before_conflict and snapshot["posts"][0]["reply"] == "가상 B의 답변"
            for response in responses:
                heartbeat(response)
            assert request("POST", "/api/reply", {"id": post_id, "reply": "확인 뒤 함께 다듬은 답변", "expected_reply": "가상 B의 답변"}, c)[0] == 201
            first, second = [event(response) for response in responses]
            assert first == second and first["posts"][0]["reply"] == "확인 뒤 함께 다듬은 답변"
            status, _, raw = request("GET", "/api/export.csv", cookie=a)
            assert status == 200 and "'=가상 질문" in raw.decode("utf-8-sig")
            restarted = module.Board(temporary, "NEW-CODE")
            assert restarted.snapshot()["posts"] == first["posts"]
            assert restarted.authenticate(a) is None
            html = (HERE / "02_게시판화면.html").read_text(encoding="utf-8")
            assert "body.textContent=post.body" in html and "answer.textContent=" in html
            print(json.dumps({"result": "PASS", "independent_sse_clients": 2, "authenticated_writers": 3, "sse_post_and_reply": True,
                              "unchanged_heartbeat_is_comment": True, "stale_reply_conflict_409": True,
                              "auth_and_origin": True, "sqlite_restart": True, "csv_formula_escape": True,
                              "scope": "Actual local HTTP/SSE; classroom LAN and browser UI remain separate checks."}))
        finally:
            with server.board.changed:
                server.board.sessions.clear()
                server.board.changed.notify_all()
            for response in responses:
                response.close()
            for connection in connections:
                connection.close()
            server.shutdown()
            server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
