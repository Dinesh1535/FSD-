"""
Module 5 - Lab Exercise 4:
Final Project - "Form-to-Insight Pipeline"
User fills form -> Data stored in MongoDB -> Python AI backend processes -> Visualization report
"""

import json
import os
from collections import Counter

FORM_SUBMISSIONS = [
    {"event": "Hackathon", "rating": 5, "sentiment": "Positive"},
    {"event": "Robotics", "rating": 4, "sentiment": "Positive"},
    {"event": "Games", "rating": 4, "sentiment": "Positive"},
    {"event": "Hackathon", "rating": 5, "sentiment": "Positive"},
    {"event": "Dancing", "rating": 5, "sentiment": "Positive"},
    {"event": "Games", "rating": 3, "sentiment": "Neutral"}
]


def run_pipeline():
    print("=== Module 5 Lab 4: Form-to-Insight Pipeline ===")
    events = Counter(x["event"] for x in FORM_SUBMISSIONS)
    sentiments = Counter(x["sentiment"] for x in FORM_SUBMISSIONS)
    avg_rating = round(sum(x["rating"] for x in FORM_SUBMISSIONS) / len(FORM_SUBMISSIONS), 2)

    report = {
        "totalSubmissions": len(FORM_SUBMISSIONS),
        "averageRating": avg_rating,
        "eventBreakdown": dict(events),
        "sentimentBreakdown": dict(sentiments)
    }

    out_file = os.path.join(os.path.dirname(__file__), "insight_report.json")
    with open(out_file, "w") as f:
        json.dump(report, f, indent=2)

    print("Average Rating:", avg_rating)
    for ev, cnt in events.items():
        print(f"  {ev:<12}: {'#' * (cnt * 4)} ({cnt})")
    print("Saved insight report ->", out_file)


if __name__ == '__main__':
    run_pipeline()
