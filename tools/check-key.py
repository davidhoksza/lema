"""Checks the signing key in LEMA_KEYSTORE_BASE64 and LEMA_KEYSTORE_PASSWORD.

Says what is wrong without printing the values or any part of them: the log is public.
"""
import base64, os, re, subprocess, sys, tempfile

text = os.environ.get("KEYSTORE_BASE64", "")
password = os.environ.get("LEMA_KEYSTORE_PASSWORD", "")
problems = []


def say(ok, what):
    print(("ok    " if ok else "WRONG ") + what)
    if not ok:
        problems.append(what)


def der_size(data):
    """Size a DER file claims to have, None if it is not one."""
    if len(data) < 4 or data[0] != 0x30:
        return None
    if data[1] == 0x80:
        return len(data)
    if data[1] < 0x80:
        return 2 + data[1]
    n = data[1] & 0x7F
    return 2 + n + int.from_bytes(data[2:2 + n], "big")


say(bool(text), "LEMA_KEYSTORE_BASE64 is set")
say(bool(password), "LEMA_KEYSTORE_PASSWORD is set")
say(password == password.strip(), "the password has no space or line break around it")
say(len(password) < 200, "the password field does not hold the key")
say(len(text) > 1000, "the key field is long enough to hold a key")
say("ToBase64String" not in text and "keytool" not in text, "the key field does not hold a command")
say("BEGIN" not in text, "the key has no BEGIN / END lines")
say(not re.search(r"[\"']", text), "the key has no quotes")
say(text.isascii(), "the key has only plain characters, no byte order mark")
say(not re.search(r"\s", text.strip()), "the key is one line")
clean = re.sub(r"-----[^-]*-----|\s|[\"'\ufeff\u200b]", "", text)
say(not re.search(r"[-_]", clean), "the key uses standard Base64, not the URL variant")
say(re.fullmatch(r"[A-Za-z0-9+/_-]*={0,2}", clean) is not None, "the key has only Base64 characters")
say(len(clean) % 4 == 0, "the key has a complete Base64 length")

data = None
try:
    body = re.sub(r"[^A-Za-z0-9+/]", "", clean.replace("-", "+").replace("_", "/"))
    data = base64.b64decode(body + "=" * (-len(body) % 4))
except ValueError:
    say(False, "the key can be decoded")
if data:
    size = der_size(data)
    say(size is not None, "the decoded key is a PKCS12 file")
    if size is not None:
        say(len(data) >= size, "the key is not cut off")
        say(len(data) <= size, "nothing is added after the key")
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "k.p12")
            with open(path, "wb") as f:
                f.write(data)
            run = lambda *a: subprocess.run(
                ["keytool", "-list", "-keystore", path, "-storepass:env", "LEMA_KEYSTORE_PASSWORD", *a],
                capture_output=True).returncode == 0
            opened = run()
            say(opened, "the password opens the key")
            if opened:
                say(run("-alias", "lema"), "the key is named lema")

print(f"\n{len(problems)} problem(s)")
sys.exit(bool(problems))
