"""Optional local accounts. Each workspace has a separate SQLite database."""
import secrets
import sqlite3
from pathlib import Path

import click
from flask import g, request, session
from werkzeug.security import check_password_hash, generate_password_hash

from .db import init_db, get_db


def register(app):
    root = Path(app.config["DATABASE"]).parent / "accounts"
    registry = root / "users.sqlite3"

    @app.cli.command("add-student")
    @click.argument("name")
    @click.password_option()
    def add_student(name, password):
        if not name.isalnum() or len(name) > 40 or len(password) < 12:
            raise click.ClickException("帳號限中英數，密碼至少 12 字元")
        root.mkdir(mode=0o700, parents=True, exist_ok=True)
        key = secrets.token_hex(16)
        with sqlite3.connect(registry) as users:
            users.execute("CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY, hash TEXT, workspace TEXT)")
            if users.execute("SELECT 1 FROM users WHERE name=?", (name,)).fetchone():
                raise click.ClickException("帳號已存在")
            g.workspace_db = root / (key + ".sqlite3")
            init_db()
            db = get_db()
            with db:
                db.execute("""UPDATE user_profiles SET department_id='dept-nutn-csie',
                    admission_year=115, current_semester_id='semester-115-1',
                    rule_set_id='nutn-csie-115-integrated-v2'""")
            users.execute("INSERT INTO users VALUES (?,?,?)", (name, generate_password_hash(password), key))

    @app.route("/api/v1/account", methods=["GET", "POST", "DELETE"])
    def account():
        if not registry.exists():
            return {"mode": "demo", **({"sampleWorkspace": True, "onlineAI": app.config.get("PRESENTATION_AI", False)} if app.config.get("PRESENTATION_DEMO") else {})}
        if request.method == "DELETE":
            session.clear()
        if request.method == "POST":
            data = request.get_json()
            if not isinstance(data, dict) or not all(isinstance(data.get(k), str) for k in ("name", "password")):
                return {"error": "請輸入帳號與密碼"}, 400
            with sqlite3.connect(registry) as users:
                row = users.execute("SELECT hash,workspace FROM users WHERE name=?", (data["name"],)).fetchone()
            if not row or not check_password_hash(row[0], data["password"]):
                return {"error": "帳號或密碼錯誤"}, 401
            session.clear()
            session.update(workspace=row[1], name=data["name"], tab=secrets.token_hex(16))
        return {"mode": "private", "name": session.get("name"), "tab": session.get("tab")}

    @app.before_request
    def identify():
        if not registry.exists() or not request.path.startswith("/api/v1/"):
            return
        if request.endpoint == "account" and request.method != "DELETE":
            return
        if not session.get("workspace") or request.headers.get("X-Study-Tab") != session.get("tab"):
            return {"error": "請重新整理並登入"}, 401
        g.workspace_db = root / (session["workspace"] + ".sqlite3")
