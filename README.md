# job-feed-starter (practice repo for a hiring task)

A small Python job feed. `jobfeed/feed.py` cleans `data/jobs.json` (325 fictional posts) into a fresher-only feed.
Run the tests: `pip install pytest && pytest -q`. Three tests fail today. See `ISSUE.md`.

`fixed under 20 min without ai help becuase they are very basic`

Install the API dependencies with `pip install -r requirements.txt`, then start the
HTTP API from the project directory with `uvicorn jobfeed.api:app --reload`.
Search the fresher feed with `GET /jobs?city=Pune&q=analyst`.

## Frontend

The mobile-first React app lives in `frontend/` and reads the job data from `data/jobs.json`.
Applications are saved per role in the browser's local storage; without a submission backend,
they are not delivered to employers.
The feed shows 10 roles per page and stores the selected category, city, and sort order in the
browser.
From the project directory, run:

```sh
cd frontend
npm install
npm run dev
```
