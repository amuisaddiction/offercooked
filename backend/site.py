"""Single-origin deployment. Explicit routes keep unknown API paths out of the SPA."""

from pathlib import Path

from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .main import app

DIST = Path(__file__).resolve().parents[1] / "dist"
app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")


@app.get("/", include_in_schema=False)
@app.get("/history", include_in_schema=False)
@app.get("/studio", include_in_schema=False)
@app.get("/studio/{key:int}/{page}", include_in_schema=False)
def frontend():
    return FileResponse(DIST / "index.html", headers={"Cache-Control": "no-cache"})
