"""Use Windows Credential Manager without returning a secret to Electron."""
import ctypes
from ctypes import wintypes
import hashlib
import json
from pathlib import Path
import re
import sys

GENERIC = 1
LOCAL_MACHINE = 2
NOT_FOUND = 1168
CANCELLED = 1223
TITLE = "AN-ATOMIZED Workforce"


class Credential(ctypes.Structure):
    _fields_ = [
        ("flags", wintypes.DWORD), ("kind", wintypes.DWORD), ("target", wintypes.LPWSTR),
        ("comment", wintypes.LPWSTR), ("last_written", wintypes.FILETIME),
        ("size", wintypes.DWORD), ("blob", ctypes.POINTER(wintypes.BYTE)),
        ("persist", wintypes.DWORD), ("attribute_count", wintypes.DWORD),
        ("attributes", ctypes.c_void_p), ("alias", wintypes.LPWSTR), ("username", wintypes.LPWSTR),
    ]


class PromptInfo(ctypes.Structure):
    _fields_ = [
        ("size", wintypes.DWORD), ("parent", wintypes.HWND), ("message", wintypes.LPCWSTR),
        ("caption", wintypes.LPCWSTR), ("banner", wintypes.HANDLE),
    ]


api = ctypes.WinDLL("advapi32", use_last_error=True)
api.CredReadW.argtypes = (wintypes.LPCWSTR, wintypes.DWORD, wintypes.DWORD,
                          ctypes.POINTER(ctypes.POINTER(Credential)))
api.CredReadW.restype = wintypes.BOOL
api.CredWriteW.argtypes = (ctypes.POINTER(Credential), wintypes.DWORD)
api.CredWriteW.restype = wintypes.BOOL
api.CredDeleteW.argtypes = (wintypes.LPCWSTR, wintypes.DWORD, wintypes.DWORD)
api.CredDeleteW.restype = wintypes.BOOL
api.CredFree.argtypes = (ctypes.c_void_p,)
api.CredFree.restype = None


def target_for(account, root):
    if not re.fullmatch(r"[a-f0-9]{32}", account):
        raise ValueError("Invalid account identifier")
    installation = hashlib.sha256(str(root.resolve()).casefold().encode()).hexdigest()[:20]
    return f"AN-ATOMIZED Workforce/{installation}/cloudflare/{account}"


def present(target):
    result = ctypes.POINTER(Credential)()
    if api.CredReadW(target, GENERIC, 0, ctypes.byref(result)):
        try:
            return result.contents.size > 0
        finally:
            api.CredFree(result)
    error = ctypes.get_last_error()
    if error == NOT_FOUND:
        return False
    raise ctypes.WinError(error)


def write(target, buffer, units):
    if not 20 <= units <= 512:
        raise ValueError("A token must be 20–512 characters")
    record = Credential(kind=GENERIC, target=target, comment="Cloudflare Workers AI replacement token",
                        size=units * ctypes.sizeof(ctypes.c_wchar),
                        blob=ctypes.cast(buffer, ctypes.POINTER(wintypes.BYTE)),
                        persist=LOCAL_MACHINE, username="Workers AI API token")
    if not api.CredWriteW(ctypes.byref(record), 0):
        raise ctypes.WinError(ctypes.get_last_error())


def forget(target):
    if api.CredDeleteW(target, GENERIC, 0):
        return
    error = ctypes.get_last_error()
    if error != NOT_FOUND:
        raise ctypes.WinError(error)


def prompt(target, parent):
    ui = ctypes.WinDLL("credui")
    call = ui.CredUIPromptForCredentialsW
    call.argtypes = (ctypes.POINTER(PromptInfo), wintypes.LPCWSTR, ctypes.c_void_p, wintypes.DWORD,
                     wintypes.LPWSTR, wintypes.ULONG, wintypes.LPWSTR, wintypes.ULONG,
                     ctypes.POINTER(wintypes.BOOL), wintypes.DWORD)
    call.restype = wintypes.DWORD
    info = PromptInfo(ctypes.sizeof(PromptInfo), parent,
                      "Enter a replacement Workers AI token in the Password box. "
                      "The token stays in Windows Credential Manager. Cloud inference remains locked.",
                      TITLE + " — Store provider credential", None)
    user = ctypes.create_unicode_buffer("Workers AI API token", 256)
    secret = ctypes.create_unicode_buffer(513)
    saved = wintypes.BOOL(False)
    try:
        # Generic credentials, always show, do not let the Windows prompt persist its own copy.
        result = call(ctypes.byref(info), target, None, 0, user, len(user), secret, len(secret),
                      ctypes.byref(saved), 0x40000 | 0x80 | 0x2)
        if result == CANCELLED:
            return False
        if result:
            raise ctypes.WinError(result)
        length = 0
        while secret[length]:
            if not re.fullmatch(r"[A-Za-z0-9_-]", secret[length]):
                raise ValueError("Enter a Cloudflare API token")
            length += 1
        write(target, secret, length)
        return True
    finally:
        ctypes.memset(ctypes.addressof(secret), 0, ctypes.sizeof(secret))


def main():
    try:
        operation, account, parent = sys.argv[1:]
        target = target_for(account, Path(__file__).resolve().parent.parent)
        if operation == "prompt":
            if not re.fullmatch(r"[0-9a-f]{1,16}", parent):
                raise ValueError("Invalid window")
            changed = prompt(target, int(parent, 16))
            reply = {"stored": present(target), "cancelled": not changed}
        elif operation == "forget":
            forget(target)
            reply = {"stored": False}
        elif operation == "status":
            reply = {"stored": present(target)}
        else:
            raise ValueError("Unknown vault operation")
    except ValueError:
        reply = {"error": "Use a valid Workers AI replacement token and account identifier."}
    except OSError:
        reply = {"error": "Windows Credential Manager did not complete the operation."}
    print(json.dumps(reply))


if __name__ == "__main__":
    main()
