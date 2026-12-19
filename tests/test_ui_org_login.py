"""Sign-in through the organization's login server over HTTP (`skill-hall ui` with ui.org_login): the browser's trip
there and back, bound to the browser that started it; the role from the groups; refusals land on the sign-in page with
the reason; the server's back-channel logout. The login server is tests/fake_issuer.py, a stand-in reached through the
gate's fetch hook, with no sockets."""

from __future__ import annotations

import json
import os
import re
import unittest
import urllib.parse
from unittest import mock

from test_ui_network import ELSEWHERE, _Served, as_account, request
from skill_hall import server as srv
from skill_hall.config import ConfigError, org_login

try:
    from fake_issuer import ISSUER, FakeIssuer
    import skill_hall.gate.oidc  # noqa: F401
except ImportError:  # the optional extra is not installed: the tests that need it say so
    FakeIssuer = None

PUBLIC = f"https://{ELSEWHERE}"
PROXY = {"X-Forwarded-Proto": "https", "X-Forwarded-For": "192.0.2.9"}
SETTINGS = {"issuer": "https://login.test/org", "client_id": "product", "roles": {"hall-admins": "admin", "eng": "editor"}}


def secret_of(issuer) -> dict[str, str]:
    """The environment that hands skill-hall the stand-in server's client secret."""
    return dict.fromkeys(["SKILL_HALL_OIDC_SECRET"], issuer.client_secret)


def set_cookies(headers) -> dict[str, str]:
    """Each Set-Cookie of an answer, by name: the value and its attributes, as sent."""
    out = {}
    for line in headers.get_all("Set-Cookie") or []:
        name, _, rest = line.partition("=")
        out[name] = rest
    return out


def onward(body: bytes) -> str:
    """Where the small page the server answers goes on to."""
    return re.search(rb'content="0;url=([^"]+)"', body).group(1).decode()


class Settings(unittest.TestCase):
    def test_the_file_names_the_server_the_client_and_a_role_for_each_group(self):
        self.assertEqual(org_login(dict(SETTINGS, groups_claim="roles")), dict(SETTINGS, groups_claim="roles"))
        for bad in ("https://x", {"issuer": "http://login.test", "client_id": "a", "roles": {"g": "admin"}},
                    {"issuer": "https://login.test", "client_id": " ", "roles": {"g": "admin"}},
                    {"issuer": "https://login.test", "client_id": "a", "roles": {"g": "viewer"}},
                    {"issuer": "https://login.test", "client_id": "a", "roles": {}},
                    dict(SETTINGS, client_secret="never in the file"),
                    dict(SETTINGS, roles={" g": "admin", "g": "reader"}), dict(SETTINGS, scope="profile email"),
                    dict(SETTINGS, issuer="https://" + "@".join(("someone", "login.test/org")))):
            with self.assertRaises(ConfigError, msg=repr(bad)):
                org_login(bad)


@unittest.skipIf(FakeIssuer is None, "the org-login extra is not installed")
class OrgLogin(_Served):
    def setUp(self) -> None:
        super().setUp()
        self.issuer = FakeIssuer(client_id="product", redirect_uri=PUBLIC + srv.ORG_CALLBACK, clock=self.clock)
        env = mock.patch.dict(os.environ, secret_of(self.issuer))
        env.start()
        self.addCleanup(env.stop)
        self.server = self.serve(protected=True, public_url=PUBLIC, org_login=SETTINGS, org_fetch=self.issuer.fetch)

    def start(self) -> tuple[str, str]:
        status, headers, _ = request(self.server.port, "GET", srv.ORG_START, headers=PROXY)
        self.assertEqual(status, 302)
        binding = set_cookies(headers)[srv.SECURE_ORG_COOKIE]
        self.assertRegex(binding, r"; Max-Age=600; HttpOnly; SameSite=Lax; Path=/; Secure$")
        return headers["Location"], binding.split(";")[0]

    def back(self, query: dict, binding: str | None):
        cookie = {"Cookie": f"{srv.SECURE_ORG_COOKIE}={binding}"} if binding else {}
        return request(self.server.port, "GET", srv.ORG_CALLBACK + "?" + urllib.parse.urlencode(query),
                       headers={**PROXY, **cookie})

    def sign_in(self, sub: str = "u-1", groups=("eng",), **claims):
        where, binding = self.start()
        self.assertTrue(where.startswith(ISSUER + "/authorize?"), where)
        return self.back(self.issuer.log_in(where, sub, list(groups), **claims), binding)

    def session(self, headers) -> str:
        value = set_cookies(headers)[srv.COOKIE]
        self.assertIn("SameSite=Strict", value)
        return value.split(";")[0]

    def test_the_trip_there_and_back_signs_in_with_the_groups_role(self):
        status, _, body = request(self.server.port, "GET", "/api/signin")
        self.assertIs(json.loads(body)["org_login"], True)
        status, headers, body = self.sign_in(groups=["eng"], preferred_username="grace")
        self.assertEqual(status, 200)
        self.assertEqual(onward(body), "/", "a page from this site goes on, so the Strict cookie goes with it")
        self.assertIn("Max-Age=0", set_cookies(headers)[srv.SECURE_ORG_COOKIE])
        session = self.session(headers)
        status, _, body = request(self.server.port, "GET", "/api/signin", cookie=session)
        self.assertEqual((json.loads(body)["name"], json.loads(body)["role"]), ("grace", "editor"))

    def test_a_callback_without_the_browsers_cookie_is_refused(self):
        where, _ = self.start()
        status, headers, body = self.back(self.issuer.log_in(where, "u-1", ["eng"]), None)
        self.assertEqual(onward(body), "/#org-error=403")
        self.assertNotIn(srv.COOKIE, set_cookies(headers))

    def test_a_person_with_no_mapped_group_gets_no_account(self):
        status, headers, body = self.sign_in(groups=["sales"])
        self.assertEqual(onward(body), "/#org-error=403")
        self.assertNotIn(srv.COOKIE, set_cookies(headers))

    def test_a_used_answer_does_not_sign_in_twice(self):
        where, binding = self.start()
        query = self.issuer.log_in(where, "u-1", ["eng"])
        self.assertEqual(onward(self.back(query, binding)[2]), "/")
        self.assertEqual(onward(self.back(query, binding)[2]), "/#org-error=403")

    def test_the_servers_back_channel_logout_ends_the_persons_sessions(self):
        session = self.session(self.sign_in(sub="u-7")[1])
        form = urllib.parse.urlencode({"logout_token": self.issuer.logout_token("u-7")}).encode()
        kind = {"Content-Type": "application/x-www-form-urlencoded"}
        status, _, body = request(self.server.port, "POST", srv.ORG_LOGOUT, body=form, headers=kind)
        self.assertEqual(status, 200, body)
        self.assertEqual(request(self.server.port, "GET", "/catalog.json", cookie=session)[0], 401)
        status, _, _ = request(self.server.port, "POST", srv.ORG_LOGOUT, body=form, headers={**kind, "Origin": PUBLIC})
        self.assertEqual(status, 403, "a browser cannot post a logout")
        status, _, _ = request(self.server.port, "POST", srv.ORG_LOGOUT, body=form, headers=kind)
        self.assertEqual(status, 400, "the same logout token works once")

    def test_the_organizations_account_signs_in_only_through_it(self):
        session = self.session(self.sign_in(sub="u-9", preferred_username="ada")[1])
        self.assertTrue(session)
        status, _, body = request(self.server.port, "POST", "/api/signin", headers={
            "Content-Type": "application/json", "Origin": PUBLIC, **PROXY},
            body=json.dumps(as_account("ada")).encode())
        self.assertIn(status, (401, 403), body)


    def test_a_look_uses_up_nothing_and_the_logout_takes_only_posts(self):
        where, binding = self.start()
        query = self.issuer.log_in(where, "u-1", ["eng"])
        status, _, _ = request(self.server.port, "HEAD", srv.ORG_CALLBACK + "?" + urllib.parse.urlencode(query),
                               headers={**PROXY, "Cookie": f"{srv.SECURE_ORG_COOKIE}={binding}"})
        self.assertEqual(status, 405)
        self.assertEqual(onward(self.back(query, binding)[2]), "/", "the HEAD did not use the answer up")
        self.assertEqual(request(self.server.port, "GET", srv.ORG_LOGOUT)[0], 405)

    def test_starts_are_limited_so_they_cannot_push_out_sign_ins_in_progress(self):
        self.server.org_asks.per_minute = 3
        statuses = [request(self.server.port, "GET", srv.ORG_START, headers=PROXY) for _ in range(4)]
        self.assertEqual([s[0] for s in statuses[:3]], [302, 302, 302])
        self.assertEqual(onward(statuses[3][2]), "/#org-error=429")

    def test_the_command_line_sets_no_password_for_the_organizations_account(self):
        from skill_hall.cli import ui as cli_ui
        self.sign_in(sub="u-3", preferred_username="lin")
        with mock.patch.object(cli_ui, "_read_new_password", side_effect=AssertionError("asked for a password")), \
                mock.patch("sys.stderr"):
            code = cli_ui._ui_password(self.folder, "set", self.folder / "config.yaml", ["lin"])
        self.assertEqual(code, 2)


@unittest.skipIf(FakeIssuer is None, "the org-login extra is not installed")
class NoAccountYet(_Served):
    def test_the_first_account_is_never_made_by_the_login_server(self):
        issuer = FakeIssuer(client_id="product", redirect_uri=PUBLIC + srv.ORG_CALLBACK, clock=self.clock)
        with mock.patch.dict(os.environ, secret_of(issuer)):
            server = self.serve(protected=False, public_url=PUBLIC, org_login=SETTINGS, org_fetch=issuer.fetch)
        for path in (srv.ORG_START, srv.ORG_CALLBACK + "?code=x&state=y"):
            status, headers, body = request(server.port, "GET", path, headers=PROXY)
            self.assertEqual((status, onward(body)), (200, "/#org-error=423"), path)
            self.assertNotIn(srv.COOKIE, set_cookies(headers))
        self.assertFalse(server.accounts.has_accounts())


class Off(_Served):
    def test_without_the_setting_the_trip_says_so_on_the_sign_in_page(self):
        server = self.serve(protected=True)
        status, _, body = request(server.port, "GET", srv.ORG_START)
        self.assertEqual((status, onward(body)), (200, "/#org-error=404"))
        self.assertIs(json.loads(request(server.port, "GET", "/api/signin")[2])["org_login"], False)
        self.assertIsNone(server.org_off, "not asked for: nothing to say at the start")

    @unittest.skipIf(FakeIssuer is None, "the org-login extra is not installed")
    def test_a_missing_secret_or_address_is_named(self):
        with mock.patch.dict(os.environ, {}, clear=False):
            os.environ.pop("SKILL_HALL_OIDC_SECRET", None)
            os.environ.pop("SKILL_HALL_OIDC_SECRET_FILE", None)
            server = self.serve(protected=True, public_url=PUBLIC, org_login=SETTINGS)
        self.assertIsNone(server.org)
        self.assertIn("SKILL_HALL_OIDC_SECRET", server.org_off)
        server = self.serve(protected=True, org_login=SETTINGS)
        self.assertIn("ui.public_url", server.org_off)


if __name__ == "__main__":
    unittest.main()
