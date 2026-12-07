from pathlib import Path
from typing import Optional

from fastapi import FastAPI

from .feed import load, search

app = FastAPI()
JOBS_PATH = Path(__file__).resolve().parent.parent / "data" / "jobs.json"


@app.get("/jobs")
def get_jobs(city: Optional[str] = None, q: Optional[str] = None):
    jobs = search(load(JOBS_PATH), city=city, role_contains=q)
    return sorted(jobs, key=lambda job: job.get("posted_on", ""), reverse=True)
