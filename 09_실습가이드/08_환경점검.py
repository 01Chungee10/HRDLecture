#!/usr/bin/env python3
"""Windows 수업 환경의 읽기 전용 진단. Python 표준 라이브러리만 사용한다.

--self-test는 모의 응답만 사용하며 실제 Windows 설치·로그인·권한 검사가 아니다.
설치·설정·권한을 변경하지 않고 인증 파일·계정·명령 출력 원문을 읽어 보고하지 않는다.
"""
from __future__ import annotations

import argparse
from dataclasses import dataclass
import json
import os
from pathlib import Path, PureWindowsPath
import platform
import re
import struct
import subprocess
import sys
from typing import Callable, Sequence

PYTHON_VERSION = (3, 11, 9)
NODE_VERSION = (26, 13, 1)
CODEX_VERSION = (0, 166, 0)
PROBE_TIMEOUT_SECONDS = 6
REQUIRED_FILES = (
    "AGENTS.md",
    "00_시작하기.md",
    "00_강의안내/07_Windows_환경설정.md",
    "01_요구분석/01_사업과조직_배경.md",
    "01_요구분석/02_전체리더_사전명부.csv",
    "01_요구분석/03_교육요구_요청.csv",
    "01_요구분석/05_요구분석_작성양식.md",
    "02_설계/01_교육과정_설계서.md",
    "02_설계/02_목표활동평가_정렬표.md",
    "02_설계/03_다면평가_문항.csv",
    "02_설계/04_측정시점_계획.csv",
    "02_설계/06_한장기획안_작성양식.md",
    "02_설계/08_참석과수료_판정기준.md",
    "03_개발/01_운영웹_요구명세.md",
    "03_개발/02_기본화면.html",
    "03_개발/03_기능추가_실습.md",
    "03_개발/04_완성화면.html",
    "03_개발/05_기능확인_체크리스트.md",
    "03_개발/06_실습화면_데이터.js",
    "03_개발/07_기능검증.mjs",
    "04_운영/01_전체리더_참석현황.csv",
    "04_운영/02_교육참석자_명부.csv",
    "04_운영/03_교육불참자_명부.csv",
    "04_운영/04_출결수료_기록.csv",
    "04_운영/05_차시별출결_기록.csv",
    "04_운영/06_안내와공지_문안.md",
    "04_운영/09_질문과과제_운영기록.csv",
    "04_운영/10_운영점검표.md",
    "05_평가/01_평가설계_명세.md",
    "05_평가/03_PSM_DID_분석.R",
    "05_평가/04_결과보고_작성양식.md",
    "05_평가/05_원자료/01_주관식의견.csv",
    "05_평가/05_원자료/02_리더시점_패널.csv",
    "05_평가/06_분석결과/00_결과요약.md",
    "05_평가/06_분석결과/03_공변량균형.csv",
    "05_평가/06_분석결과/05_DID결과.csv",
    "05_평가/06_분석결과/07_결측탈락.csv",
    "05_평가/06_분석결과/08_매칭요약.csv",
    "05_평가/06_분석결과/09_최종표본균형.csv",
    "05_평가/06_분석결과/10_참석불참_기술통계.csv",
    "05_평가/06_분석결과/11_주관식_코딩예시.csv",
    "06_공통자료/00_가상데이터_설명.md",
    "06_공통자료/05_가상교육과정.csv",
    "08_실습산출물/00_저장안내.md",
    "09_실습가이드/01_실습페이지.html",
    "09_실습가이드/02_화면.css",
    "09_실습가이드/03_실습진행.js",
    "09_실습가이드/04_단계콘텐츠.js",
    "09_실습가이드/05_로컬실행.py",
    "09_실습가이드/08_환경점검.py",
)


@dataclass(frozen=True)
class ToolSpec:
    key: str
    label: str
    names: tuple[str, ...]
    arguments: tuple[str, ...]
    parser: str
    expected: tuple[int, ...] | None = None
    compare_parts: int | None = None


TOOLS = (
    ToolSpec("powershell", "Windows PowerShell", ("powershell.exe",),
             ("-NoLogo", "-NoProfile", "-NonInteractive", "-Command",
              "[Console]::WriteLine($PSVersionTable.PSVersion.ToString())"),
             "powershell", (5, 1), 2),
    ToolSpec("python_launcher", "py -3.11", ("py.exe",),
             ("-3.11", "--version"), "python", PYTHON_VERSION),
    ToolSpec("node", "Node.js", ("node.exe",), ("--version",), "node", NODE_VERSION),
    ToolSpec("npm", "npm CLI", ("npm.cmd",), ("--version",), "npm"),
    ToolSpec("codex", "Codex CLI", ("codex.cmd", "codex.exe"),
             ("--version",), "codex", CODEX_VERSION),
    ToolSpec("git", "Git for Windows", ("git.exe",), ("--version",), "git"),
    ToolSpec("vscode", "VS Code Stable CLI", ("code.cmd",), ("--version",), "vscode"),
)
VERSION_PATTERNS = {
    "powershell": r"(\d+\.\d+(?:\.\d+){0,2})",
    "python": r"Python (\d+\.\d+\.\d+)",
    "node": r"v?(\d+\.\d+\.\d+)",
    "npm": r"(\d+\.\d+\.\d+)",
    "codex": r"codex-cli (\d+\.\d+\.\d+)",
    "git": r"git version (\d+\.\d+\.\d+)\.windows\.\d+",
    "vscode": r"(\d+\.\d+\.\d+)",
}


def version_string(version: Sequence[int]) -> str:
    return ".".join(str(part) for part in version)


def parse_version(kind: str, output: str) -> tuple[int, ...] | None:
    """허용된 버전 행만 추출한다. 원문은 보고서로 전달하지 않는다."""
    for line in output.splitlines():
        match = re.fullmatch(VERSION_PATTERNS[kind], line.strip())
        if match:
            try:
                return tuple(int(part) for part in match[1].split("."))
            except ValueError:
                return None
    return None


def result(key: str, label: str, passed: bool, message: str, **details: object) -> dict:
    return {"id": key, "label": label, "status": "pass" if passed else "fail",
            "message": message, **details}


def version_result(spec: ToolSpec, version: tuple[int, ...]) -> dict:
    compared = version[:spec.compare_parts] if spec.compare_parts else version
    passed = spec.expected is None or compared == spec.expected
    message = (
        "필요한 버전을 확인했습니다." if passed and spec.expected else
        "설치된 CLI를 확인했습니다." if passed else
        "수업 기준 버전과 다릅니다. Windows 환경설정 문서에서 해당 도구를 확인하세요."
    )
    return result(spec.key, spec.label, passed, message,
                  observed_version=version_string(version),
                  expected_version=version_string(spec.expected) if spec.expected else "설치된 CLI의 버전 확인")


def safe_is_file(path: Path) -> bool:
    try:
        return path.is_file()
    except OSError:
        return False


def git_marker_exists(root: Path) -> bool:
    try:
        marker = root / ".git"
        return marker.is_dir() or marker.is_file()
    except OSError:
        return False


def inspect_repository(root: Path, current: Path, *,
                       is_file: Callable[[Path], bool] = safe_is_file,
                       git_present: bool | None = None) -> list[dict]:
    """필수 파일의 존재만 확인한다. CSV나 개인 결과의 본문을 읽지 않는다."""
    same = root.resolve() == current.resolve()
    missing = [name for name in REQUIRED_FILES if not is_file(root / name)]
    checkout = git_marker_exists(root) if git_present is None else git_present
    return [
        result("working_directory", "현재 작업 위치", same,
               "저장소 루트에서 실행 중입니다." if same else
               "VS Code에서 HRDLecture 폴더를 열고 저장소 루트의 PowerShell에서 실행하세요."),
        result("git_checkout", "Clone 폴더", checkout,
               "Git 작업 폴더 표시를 확인했습니다." if checkout else
               ".git 표시가 없습니다. ZIP·공개 사이트 폴더 대신 Clone한 저장소에서 실행하세요."),
        result("required_files", "필수 입력 파일", not missing,
               "필수 입력 파일이 모두 있습니다." if not missing else
               "필수 파일이 누락되었거나 읽기 가능한 파일로 확인되지 않았습니다.",
               checked_count=len(REQUIRED_FILES), missing_files=missing),
    ]


def host_checks(*, windows: bool, build: int | None, product_type: int | None,
                machine: str, pointer_bits: int, python_version: tuple[int, ...]) -> list[dict]:
    windows_11 = windows and build is not None and build >= 22000 and product_type == 1
    x64 = windows and machine.casefold() in {"amd64", "x86_64"} and pointer_bits == 64
    return [
        result("windows", "Windows 11", windows_11,
               "Windows 11 클라이언트 기준을 확인했습니다." if windows_11 else
               "Windows 11 클라이언트 환경이 필요합니다. 다른 환경의 성공으로 대체하지 않습니다.",
               observed_build=build if windows else None),
        result("architecture", "x64 환경과 64비트 Python", x64,
               "x64 환경과 64비트 Python을 확인했습니다." if x64 else
               "수업 기준은 Windows x64와 64비트 Python입니다.", python_bits=pointer_bits),
        version_result(ToolSpec("python_runtime", "현재 Python", (), (),
                                "python", PYTHON_VERSION), python_version),
    ]


def find_installed_command(names: Sequence[str], root: Path) -> str | None:
    """PATH의 명시된 디렉터리만 검색한다. 현재 폴더의 동명 파일은 실행하지 않는다."""
    resolved_root = root.resolve()
    for name in names:
        for directory in os.get_exec_path():
            if not directory:
                continue
            try:
                base = Path(directory).resolve()
                if base == Path.cwd().resolve() or base.is_relative_to(resolved_root):
                    continue
                candidate = base / name
                if candidate.is_file():
                    resolved = candidate.resolve()
                    if not resolved.is_relative_to(resolved_root):
                        return str(resolved)
            except (OSError, ValueError):
                continue
    return None


def build_invocation(executable: str, arguments: Sequence[str], *,
                     windows: bool, cmd_exe: str | None = None) -> tuple[list[str] | str, str | None]:
    """고정된 버전 명령만 호출한다. .cmd는 명시적인 cmd.exe 인용을 사용한다."""
    suffix = PureWindowsPath(executable).suffix.casefold()
    if windows and suffix in {".cmd", ".bat"}:
        # cmd.exe의 변수 확장·따옴표 경계 변경을 허용하지 않는다.
        # 공백·한글·괄호·&는 전체 경로 인용 안에 유지된다.
        if any(char in executable for char in ('"', "%", "!", "^", "\r", "\n")):
            raise ValueError("unsupported_batch_path")
        if not PureWindowsPath(executable).is_absolute():
            raise ValueError("batch_path_must_be_absolute")
        if not arguments or any(not re.fullmatch(r"[-A-Za-z0-9_.:/]+", arg) for arg in arguments):
            raise ValueError("batch_arguments_must_be_fixed_tokens")
        if not cmd_exe or not PureWindowsPath(cmd_exe).is_absolute():
            raise ValueError("cmd_exe_missing")
        if any(char in cmd_exe for char in ('"', "%", "!", "^", "\r", "\n")):
            raise ValueError("unsupported_cmd_path")
        # 리스트 인용의 재변환 대신 CreateProcess에 정확한 명령 문자열을 전달한다.
        command_line = f'"{cmd_exe}" /d /s /v:off /c ""{executable}" ' + " ".join(arguments) + '"'
        return command_line, cmd_exe
    return [executable, *arguments], None


def check_tool(spec: ToolSpec, root: Path, *, windows: bool,
               finder: Callable[[Sequence[str], Path], str | None] = find_installed_command,
               runner: Callable = subprocess.run, cmd_exe: str | None = None) -> dict:
    if not windows:
        return result(spec.key, spec.label, False,
                      "Windows가 아니므로 Windows 설치 명령을 실행하지 않았습니다.", reason="not_windows")
    executable = finder(spec.names, root)
    if not executable:
        return result(spec.key, spec.label, False,
                      "PATH에서 필요한 명령을 찾지 못했습니다. 설치 안내와 새 PowerShell 터미널을 확인하세요.",
                      reason="missing_command")
    try:
        invocation, override = build_invocation(executable, spec.arguments, windows=windows, cmd_exe=cmd_exe)
    except ValueError:
        return result(spec.key, spec.label, False,
                      ".cmd 경로를 안전하게 호출할 수 없습니다. 경로·설치 위치를 수동 확인하세요.",
                      reason="unsupported_command_path")
    try:
        completed = runner(
            invocation, executable=override, cwd=str(root), shell=False,
            stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
            timeout=PROBE_TIMEOUT_SECONDS, check=False,
        )
    except subprocess.TimeoutExpired:
        return result(spec.key, spec.label, False,
                      "버전 확인 제한 시간을 넘었습니다. 실제 도구 시작 상태를 확인하세요.", reason="timeout")
    except (OSError, ValueError):
        return result(spec.key, spec.label, False,
                      "버전 명령을 실행하지 못했습니다. 설치 안내를 확인하세요.", reason="launch_failed")
    if completed.returncode != 0:
        return result(spec.key, spec.label, False,
                      "버전 명령이 성공하지 않았습니다. 원문 출력은 보고서에 포함하지 않습니다.",
                      reason="nonzero_exit", command_exit_code=int(completed.returncode))
    raw = completed.stdout + b"\n" + completed.stderr
    version = parse_version(spec.parser, raw.decode("utf-8", errors="replace"))
    if version is None:
        return result(spec.key, spec.label, False,
                      "허용된 버전 표기를 확인하지 못했습니다. 원문 출력은 보고서에 포함하지 않습니다.",
                      reason="unrecognized_version")
    return version_result(spec, version)


MANUAL_CHECKS = [
    {
        "id": "codex_login", "automatic": False, "location": "VS Code의 PowerShell",
        "instruction": "학습자가 로그인 상태를 직접 확인합니다. 상태 출력이나 계정 정보를 보고서에 붙이지 않습니다.",
        "powershell_command": "codex.cmd login status",
    },
    {
        "id": "codex_permissions", "automatic": False, "location": "시작은 PowerShell, 권한 확인은 Codex 대화 입력창",
        "instruction": "아래 시작 명령은 PowerShell에 입력합니다. 이미 Codex가 실행 중이면 시작을 반복하지 않습니다. Codex 대화에서 /status로 현재 폴더와 실제 workspace-write 권한·승인 설정을 확인합니다. /status는 PowerShell 명령이 아닙니다.",
        "powershell_command": "codex.cmd --sandbox workspace-write --ask-for-approval on-request",
    },
]


def diagnose() -> dict:
    root = Path(__file__).resolve().parents[1]
    windows = sys.platform == "win32"
    build = product_type = None
    if windows:
        info = sys.getwindowsversion()
        build, product_type = info.build, info.product_type
    checks = host_checks(windows=windows, build=build, product_type=product_type,
                         machine=platform.machine(), pointer_bits=struct.calcsize("P") * 8,
                         python_version=tuple(sys.version_info[:3]))
    checks.extend(inspect_repository(root, Path.cwd()))
    cmd_exe = str(Path(os.environ.get("SystemRoot", r"C:\Windows")) / "System32" / "cmd.exe") if windows else None
    checks.extend(check_tool(spec, root, windows=windows, cmd_exe=cmd_exe) for spec in TOOLS)
    passed = all(item["status"] == "pass" for item in checks)
    return {
        "mode": "environment_diagnostic", "read_only": True,
        "all_automatic_checks_passed": passed,
        "live_windows_automatic_checks_passed": windows and passed,
        "exit_code": 0 if passed else 1, "checks": checks, "manual_checks": MANUAL_CHECKS,
        "notice": "종료코드 0은 자동 검사 통과입니다. 로그인·실제 Codex 권한·브라우저 동작은 별도 수동 확인입니다.",
    }


def self_test() -> dict:
    """실제 명령 실행·설치·파일 생성 없이 핵심 분기를 검사한다."""
    tests = []
    root = Path("self_test_repository")
    cmd = r"C:\Windows\System32\cmd.exe"
    node = next(spec for spec in TOOLS if spec.key == "node")
    npm = next(spec for spec in TOOLS if spec.key == "npm")
    codex = next(spec for spec in TOOLS if spec.key == "codex")
    git = next(spec for spec in TOOLS if spec.key == "git")
    vscode = next(spec for spec in TOOLS if spec.key == "vscode")

    def verify(name: str, test: Callable[[], bool]) -> None:
        try:
            ok = bool(test())
        except Exception:
            ok = False
        tests.append(result(name, name, ok, "모의 검사 통과" if ok else "모의 검사 실패"))

    def fake_probe(spec: ToolSpec, stdout: bytes = b"", stderr: bytes = b"",
                   code: int = 0, missing: bool = False, timeout: bool = False) -> dict:
        def finder(names: Sequence[str], _: Path) -> str | None:
            return None if missing else r"C:\Program Files\HRD Tools" + "\\" + names[0]

        def runner(args: object, **kwargs: object) -> subprocess.CompletedProcess:
            if timeout:
                raise subprocess.TimeoutExpired("fixed_version_command", PROBE_TIMEOUT_SECONDS)
            return subprocess.CompletedProcess(args, code, stdout, stderr)

        return check_tool(spec, root, windows=True, finder=finder, runner=runner, cmd_exe=cmd)

    verify("parse_known_versions", lambda: all((
        parse_version("python", "Python 3.11.9") == PYTHON_VERSION,
        parse_version("node", "v26.13.1\n") == NODE_VERSION,
        parse_version("npm", "11.0.0\n") == (11, 0, 0),
        parse_version("codex", "codex-cli 0.166.0\n") == CODEX_VERSION,
        parse_version("powershell", "5.1.26100.6584") == (5, 1, 26100, 6584),
        parse_version("git", "git version 2.52.0.windows.1") == (2, 52, 0),
        parse_version("vscode", "1.114.0\nabcdef\nx64") == (1, 114, 0),
    )))
    verify("reject_prerelease_pins", lambda:
           parse_version("node", "v26.13.1-rc.1") is None and
           parse_version("codex", "codex-cli 0.166.0-beta") is None)
    verify("correct_pinned_command", lambda: fake_probe(node, b"v26.13.1")["status"] == "pass")
    verify("wrong_node_version", lambda: fake_probe(node, b"v26.13.0")["status"] == "fail")
    verify("wrong_codex_version", lambda: fake_probe(codex, b"codex-cli 0.165.0")["status"] == "fail")
    verify("missing_command", lambda: fake_probe(node, missing=True)["reason"] == "missing_command")
    verify("npm_presence_check", lambda:
           fake_probe(npm, b"11.0.0")["status"] == "pass" and
           fake_probe(npm, missing=True)["reason"] == "missing_command")
    verify("reject_other_git_distribution", lambda:
           fake_probe(git, b"git version 2.52.0")["reason"] == "unrecognized_version")
    verify("reject_vscode_insiders", lambda:
           fake_probe(vscode, b"1.114.0-insider\nabcdef\nx64")["reason"] == "unrecognized_version")
    verify("command_timeout", lambda: fake_probe(node, timeout=True)["reason"] == "timeout")
    verify("nonzero_command", lambda: fake_probe(node, code=1)["reason"] == "nonzero_exit")
    verify("unrecognized_output", lambda: fake_probe(node, b"not a version")["reason"] == "unrecognized_version")
    verify("direct_exe_arguments", lambda:
           build_invocation(r"C:\Program Files\nodejs\node.exe", ("--version",), windows=True)[0]
           == [r"C:\Program Files\nodejs\node.exe", "--version"])
    expected_batch = f'"{cmd}" /d /s /v:off /c ""C:\\사용자 자료 & (실습)\\code.cmd" --version"'
    verify("quoted_cmd_path", lambda:
           build_invocation(r"C:\사용자 자료 & (실습)\code.cmd", ("--version",),
                            windows=True, cmd_exe=cmd) == (expected_batch, cmd))

    def batch_rejected(path: str, args: tuple[str, ...]) -> bool:
        try:
            build_invocation(path, args, windows=True, cmd_exe=cmd)
        except ValueError:
            return True
        return False

    verify("reject_cmd_expansion_path", lambda:
           batch_rejected(r"C:\Users\%TOKEN%\codex.cmd", ("--version",)))
    verify("reject_cmd_injected_argument", lambda:
           batch_rejected(r"C:\Tools\codex.cmd", ("--version & echo private",)))
    verify("root_and_file_checks_pass", lambda:
           all(item["status"] == "pass" for item in
               inspect_repository(root, root, is_file=lambda _: True, git_present=True)))
    verify("wrong_working_directory", lambda:
           inspect_repository(root, root / "03_개발", is_file=lambda _: True, git_present=True)[0]["status"] == "fail")
    verify("missing_input_files", lambda:
           inspect_repository(root, root, is_file=lambda _: False, git_present=True)[2]["missing_files"]
           == list(REQUIRED_FILES))
    verify("missing_git_checkout", lambda:
           inspect_repository(root, root, is_file=lambda _: True, git_present=False)[1]["status"] == "fail")
    verify("windows_11_x64_checks", lambda:
           all(item["status"] == "pass" for item in host_checks(
               windows=True, build=26100, product_type=1, machine="AMD64",
               pointer_bits=64, python_version=PYTHON_VERSION)))
    verify("wrong_windows_architecture_python", lambda:
           all(item["status"] == "fail" for item in host_checks(
               windows=True, build=19045, product_type=1, machine="ARM64",
               pointer_bits=32, python_version=(3, 11, 8))))
    sensitive_fixture = "SYNTHETIC_PRIVATE_OUTPUT_MARKER"
    verify("no_raw_command_output", lambda:
           sensitive_fixture not in json.dumps(
               fake_probe(node, b"v26.13.1", sensitive_fixture.encode()), ensure_ascii=False))
    verify("non_windows_does_not_run_command", lambda:
           check_tool(node, root, windows=False,
                      finder=lambda *_: (_ for _ in ()).throw(AssertionError()))["reason"] == "not_windows")
    passed = all(item["status"] == "pass" for item in tests)
    return {
        "mode": "self_test", "read_only": True, "all_self_tests_passed": passed,
        "live_windows_automatic_checks_passed": False,
        "exit_code": 0 if passed else 1, "checks": tests, "manual_checks": [],
        "notice": "모의 응답으로 로직만 검사했습니다. 실제 Windows 설치·로그인·권한은 검증하지 않았습니다.",
    }


class SafeArgumentParser(argparse.ArgumentParser):
    def error(self, message: str) -> None:
        # 잘못 붙인 값에 계정 정보 등이 있더라도 그대로 되풀이하지 않는다.
        self.print_usage(sys.stderr)
        self.exit(1, "지원되는 옵션은 --json, --self-test, --help입니다.\n")


def print_text_report(report: dict) -> None:
    print("HRD Windows 환경 점검" if report["mode"] != "self_test" else "HRD 환경 점검 로직의 모의 검사")
    for item in report["checks"]:
        marker = "PASS" if item["status"] == "pass" else "FAIL"
        version = " / " + item["observed_version"] if "observed_version" in item else ""
        print(f"[{marker}] {item['label']}{version}: {item['message']}")
        for name in item.get("missing_files", []):
            print("  - " + name)
    print(report["notice"])
    for manual in report["manual_checks"]:
        print(f"\n수동 확인 — {manual['location']}: {manual['instruction']}")
        print(chr(96) * 3 + "powershell")
        print(manual["powershell_command"])
        print(chr(96) * 3)
    print(f"\n종료코드: {report['exit_code']}")


def main(argv: Sequence[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    parser = SafeArgumentParser(
        prog="08_환경점검.py",
        description="설치·로그인·권한 변경 없이 Windows 수업 환경을 확인합니다.",
    )
    parser.add_argument("--json", action="store_true", help="보고서를 JSON으로 stdout에만 출력")
    parser.add_argument("--self-test", action="store_true", help="실제 명령·설치 대신 모의 응답으로 로직 검사")
    options = parser.parse_args(argv)
    report = self_test() if options.self_test else diagnose()
    if options.json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        print_text_report(report)
    return report["exit_code"]


if __name__ == "__main__":
    raise SystemExit(main())
