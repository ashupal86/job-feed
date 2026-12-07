# small fixes in the feed for test cases to pass
1. normalize_city CITY_ALIASES was missing the `Bangalore` so added it to pass the failing test case.
2. min_years was returing the last element of the list instead of the first.
3. dedup was missing the lower attribute in strings and url was ignored as per the test name.

# added search with a small fastapi backend

`ofcoure AI is used.`
### setup and run cmds
>pip install -r requirements.txt
>python -m uvicorn jobfeed.api:app --reload

#### prompt used
## Backend
>  add `search(jobs, city=None, role_contains=None, fresher_only=True)` to `jobfeed/feed.py` and expose it as a small HTTP endpoint `GET /jobs?city=Pune&q=analyst` (FASTAPI). Return JSON sorted newest first. 
## Frontend 
>1. build one mobile-first page that shows the fresher feed from `data/jobs.json` with a city filter and a search box. we are using react for this and make use of tailwindcss, shadncn, accertinity ui compontents instead of building own only do the implmention first
> 2. insead of new page for each role make use of full size  cards and do use a loader for better UX
> 3. use pagination and categorise them and show filter option for on top itself like it,hr,operations,etc so on the go option selct and cache thier prefrence