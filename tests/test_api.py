import jobfeed.api as api


def test_jobs_endpoint_filters_to_freshers(monkeypatch):
    jobs = [
        {
            "company": "Acme",
            "city": "Pune",
            "title": "Analyst",
            "experience": "Fresher",
            "posted_on": "2026-11-20",
        },
        {
            "company": "Acme",
            "city": "Pune",
            "title": "Senior Analyst",
            "experience": "5 years",
            "posted_on": "2026-11-30",
        },
        {
            "company": "Beta",
            "city": "Mumbai",
            "title": "Analyst",
            "experience": "Fresher",
            "posted_on": "2026-12-01",
        },
    ]
    monkeypatch.setattr(api, "load", lambda path: jobs)

    results = api.get_jobs(city="Pune", q="analyst")

    assert [job["posted_on"] for job in results] == ["2026-11-20"]


def test_jobs_endpoint_sorts_matching_jobs_newest_first(monkeypatch):
    jobs = [
        {
            "company": "Acme",
            "city": "Pune",
            "title": "Analyst",
            "experience": "Fresher",
            "posted_on": "2026-11-20",
        },
        {
            "company": "Beta",
            "city": "Pune",
            "title": "Data Analyst",
            "experience": "Fresher",
            "posted_on": "2026-11-30",
        },
    ]
    monkeypatch.setattr(api, "load", lambda path: jobs)

    results = api.get_jobs(city="Pune", q="analyst")

    assert [job["posted_on"] for job in results] == [
        "2026-11-30",
        "2026-11-20",
    ]
