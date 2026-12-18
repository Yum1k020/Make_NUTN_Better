import json
from pathlib import Path
from app import create_app


def test_accounts_and_import(tmp_path):
    app = create_app({"TESTING": True, "DATABASE": str(tmp_path / "test.db")})
    clients = []
    for name in ["first", "second"]:
        password = "test-password-012"
        result = app.test_cli_runner().invoke(args=["add-student", name, "--password", password])
        assert result.exit_code == 0, result.exception
        c = app.test_client()
        assert c.get("/api/v1/tasks").status_code == 401
        token = c.post("/api/v1/account", json=dict(name=name,password=password)).json["tab"]
        c.environ_base["HTTP_X_STUDY_TAB"] = token
        clients.append(c)
    a,b = clients
    sample = json.loads((Path(__file__).resolve().parents[2]/"frontend/public/sample.json").read_text())
    res = a.post("/api/v1/academic-import", json=sample)
    assert res.status_code == 201, res.json
    assert len(a.get("/api/v1/tasks").json["data"]) == 1
    assert not b.get("/api/v1/tasks").json["data"]
    sample["items"].reverse()
    assert a.post("/api/v1/academic-import",json=sample).status_code >= 400
    assert len(a.get("/api/v1/tasks").json["data"]) == 1
    assert a.delete("/api/v1/account").status_code == 200
    assert a.get("/api/v1/tasks").status_code == 401
