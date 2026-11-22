"""
TechFest "Form-to-Insight" Data Analytics Pipeline
JNTUA Autonomous CSE - Unit V Lab Exercise 4:
"Final Project – Form-to-Insight Pipeline:
User fills form → Data stored in MongoDB → Python AI backend processes → Visualization dashboard"
"""

import json
import os

# Sample simulated form records if MongoDB is not installed
DEMO_FORM_DATA = [
    {"eventTrack": "AI & Machine Learning", "rating": 5, "sentiment": "Positive", "year": "III", "dept": "CSE"},
    {"eventTrack": "Web3 & Full Stack", "rating": 4, "sentiment": "Positive", "year": "II", "dept": "IT"},
    {"eventTrack": "Robotics & IoT", "rating": 4, "sentiment": "Positive", "year": "IV", "dept": "ECE"},
    {"eventTrack": "AI & Machine Learning", "rating": 5, "sentiment": "Positive", "year": "III", "dept": "AI&DS"},
    {"eventTrack": "Cyber Security", "rating": 5, "sentiment": "Positive", "year": "IV", "dept": "CSE"},
    {"eventTrack": "Cloud & DevOps", "rating": 3, "sentiment": "Neutral", "year": "III", "dept": "CSE"},
    {"eventTrack": "AI & Machine Learning", "rating": 4, "sentiment": "Positive", "year": "I", "dept": "CSE"},
    {"eventTrack": "Web3 & Full Stack", "rating": 5, "sentiment": "Positive", "year": "III", "dept": "CSE"},
    {"eventTrack": "Robotics & IoT", "rating": 3, "sentiment": "Constructive", "year": "II", "dept": "ECE"},
    {"eventTrack": "Cyber Security", "rating": 4, "sentiment": "Positive", "year": "IV", "dept": "IT"}
]

def run_form_to_insight_pipeline():
    print("=" * 70)
    print(" TechFest Final Project: Form-to-Insight Pipeline (Unit V Lab 4)")
    print("=" * 70)
    print(" [Stage 1: Ingestion] Fetching form submissions from database/storage...")

    data = DEMO_FORM_DATA
    print(f" Loaded {len(data)} participant records.")

    print("\n [Stage 2: Processing & Aggregation]")
    track_counts = {}
    sentiment_counts = {}
    total_ratings = 0

    for item in data:
        t = item["eventTrack"]
        s = item["sentiment"]
        track_counts[t] = track_counts.get(t, 0) + 1
        sentiment_counts[s] = sentiment_counts.get(s, 0) + 1
        total_ratings += item["rating"]

    avg_rating = total_ratings / len(data)

    print(f" • Average Satisfaction Rating: {avg_rating:.2f} / 5.0 ★")
    print(" • Event Track Registrations:")
    for track, count in track_counts.items():
        bar = "█" * (count * 4)
        print(f"   - {track:<25}: {count:2d} participants | {bar}")

    print("\n • Sentiment Classification Distribution:")
    for sent, count in sentiment_counts.items():
        pct = (count / len(data)) * 100
        print(f"   - {sent:<15}: {count} ({pct:.1f}%)")

    # Save summary report as insight artifact
    insight_report = {
        "pipeline_status": "SUCCESS",
        "total_records": len(data),
        "average_rating": round(avg_rating, 2),
        "track_popularity": track_counts,
        "sentiment_distribution": sentiment_counts
    }

    output_path = os.path.join(os.path.dirname(__file__), "form_to_insight_summary.json")
    with open(output_path, "w") as f:
        json.dump(insight_report, f, indent=2)

    print(f"\n [Stage 3: Dashboard Export] Insight report saved to: {output_path}")
    print("=" * 70)

if __name__ == '__main__':
    run_form_to_insight_pipeline()
