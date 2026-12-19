"""Passkey sign-in over HTTP (`skill-hall ui` with ui.public_url and the WebAuthn library): add one after a recent
sign-in, sign in with it and no name, remove it; refused when off, from another origin, or with a stale sign-in. The
passkey is tests/soft_authenticator.py, a software one that answers as a browser and a platform authenticator do."""

from __future__ import annotations

import json
import unittest

from test_ui_network import ELSEWHERE, _Served, as_account, given, request, session_of
from skill_hall.server import open_passkeys

try:
    import webauthn  # noqa: F401
    from soft_authenticator import SoftAuthenticator
except ImportError:  # the optional extra is not installed: the tests that need it say so
    SoftAuthenticator = None

PUBLIC = f"https://{ELSEWHERE}"
def given_admin() -> dict:
    from test_ui_network import PASSWORD as typed
    return given(typed)


PROXY = {"X-Forwarded-Proto": "https", "X-Forwarded-For": "192.0.2.9"}


def send(port: int, path: str, value: dict | None = None, cookie: str | None = None, origin: str = PUBLIC):
    """A POST as the browser on the public https address sends it, through the proxy in front."""
    return request(port, "POST", path, cookie=cookie, body=json.dumps(value or {}).encode(),
                   headers={"Content-Type": "application/json", "Origin": origin, **PROXY})


class Off(_Served):
    def test_without_the_public_address_passkeys_are_off_and_say_how_to_turn_them_on(self):
        server = self.serve(protected=True)
        status, _, body = send(server.port, "/api/passkeys/signin-options")
        self.assertEqual(status, 404)
        self.assertIn("ui.public_url", json.loads(body)["error"])
        status, _, body = request(server.port, "GET", "/api/signin")
        self.assertIs(json.loads(body)["passkeys"], False)

    def test_a_missing_library_is_named_with_its_install_command(self):
        import builtins
        real = builtins.__import__

        def refuse(name, *args, **kwargs):
            if name.endswith("passkeys") and args and args[2] and "Passkeys" in (args[2] or ()):
                raise ImportError(name)
            return real(name, *args, **kwargs)

        builtins.__import__ = refuse
        try:
            keys, why = open_passkeys(None, PUBLIC)
        finally:
            builtins.__import__ = real
        self.assertIsNone(keys)
        self.assertIn('pip install "skill-hall[passkeys]"', why)


@unittest.skipIf(SoftAuthenticator is None, "the passkey extra is not installed")
class Passkeys(_Served):
    def setUp(self) -> None:
        super().setUp()
        self.server = self.serve(protected=True, public_url=PUBLIC)
        self.device = SoftAuthenticator(PUBLIC)

    def admin(self) -> str:
        status, headers, body = send(self.server.port, "/api/signin", given_admin())
        self.assertEqual(status, 200, body)
        return session_of(headers)

    def add(self, cookie: str) -> str:
        status, _, body = send(self.server.port, "/api/passkeys/add-options", cookie=cookie)
        self.assertEqual(status, 200, body)
        answer = self.device.create(json.dumps(json.loads(body)["options"]))
        status, _, body = send(self.server.port, "/api/passkeys/add", {"credential": answer, "label": "laptop"},
                               cookie=cookie)
        self.assertEqual(status, 200, body)
        return json.loads(body)["added"]

    def passkey_sign_in(self, origin: str = PUBLIC):
        status, _, body = send(self.server.port, "/api/passkeys/signin-options", origin=origin)
        self.assertEqual(status, 200, body)
        answer = self.device.get(json.dumps(json.loads(body)["options"]))
        return send(self.server.port, "/api/passkeys/signin", {"credential": answer}, origin=origin)

    def test_a_passkey_added_after_sign_in_signs_in_with_no_name(self):
        cookie = self.admin()
        status, _, body = request(self.server.port, "GET", "/api/signin", cookie=cookie)
        self.assertIs(json.loads(body)["passkeys"], True)
        added = self.add(cookie)
        status, _, body = request(self.server.port, "GET", "/api/passkeys", cookie=cookie)
        self.assertEqual([(p["id"], p["label"]) for p in json.loads(body)["passkeys"]], [(added, "laptop")])
        status, headers, body = self.passkey_sign_in()
        self.assertEqual(status, 200, body)
        fresh = session_of(headers)
        status, _, body = request(self.server.port, "GET", "/api/signin", cookie=fresh)
        self.assertEqual((json.loads(body)["name"], json.loads(body)["role"]), ("admin", "admin"))

    def test_adding_one_needs_a_sign_in_from_the_last_ten_minutes(self):
        cookie = self.admin()
        self.clock.now += 601
        status, _, body = send(self.server.port, "/api/passkeys/add-options", cookie=cookie)
        self.assertEqual(status, 401, body)
        self.assertIn("sign in again", json.loads(body)["error"])

    def test_nobody_signed_in_adds_one_and_this_machines_browser_has_none(self):
        status, _, _ = send(self.server.port, "/api/passkeys/add-options")
        self.assertEqual(status, 401)

    def test_an_answer_made_for_another_site_is_refused(self):
        self.add(self.admin())
        self.device.origin = "https://elsewhere.example"
        status, _, body = self.passkey_sign_in()
        self.assertEqual(status, 401, body)

    def test_a_removed_passkey_signs_in_no_more(self):
        cookie = self.admin()
        added = self.add(cookie)
        status, _, body = send(self.server.port, "/api/passkeys/remove", {"id": added}, cookie=cookie)
        self.assertEqual(status, 200, body)
        status, _, body = self.passkey_sign_in()
        self.assertEqual(status, 401, body)

    def test_a_used_challenge_does_not_work_twice(self):
        self.add(self.admin())
        status, _, body = send(self.server.port, "/api/passkeys/signin-options")
        options = json.dumps(json.loads(body)["options"])
        answer = self.device.get(options)
        self.assertEqual(send(self.server.port, "/api/passkeys/signin", {"credential": answer})[0], 200)
        self.assertEqual(send(self.server.port, "/api/passkeys/signin", {"credential": answer})[0], 401)

    def test_another_persons_passkey_is_not_removed_by_a_reader(self):
        admin = self.admin()
        added = self.add(admin)
        status, _, body = send(self.server.port, "/api/accounts/invite", {"role": "reader"}, cookie=admin)
        code = json.loads(body)["link"].split("=")[1]
        status, headers, body = send(self.server.port, "/api/accept",
                                     {"code": code, **as_account("rita")})
        self.assertEqual(status, 200, body)
        reader = session_of(headers)
        self.assertEqual(send(self.server.port, "/api/passkeys/remove", {"id": added}, cookie=reader)[0], 403)


if __name__ == "__main__":
    unittest.main()
