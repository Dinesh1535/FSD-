"""
Module 5 - Lab Exercise 3:
Interactive Data Analytics Dashboard (Streamlit when installed, Matplotlib + CLI fallback).
Run CLI + Chart: python analytics_dashboard.py
Run Web UI     : streamlit run analytics_dashboard.py
"""

import importlib
import os
from collections import Counter

SAMPLE_ROWS = [
    {"Name": "Aarav", "Event": "Hackathon", "Rating": 5},
    {"Name": "Priya", "Event": "Robotics", "Rating": 4},
    {"Name": "Rohan", "Event": "Games", "Rating": 4},
    {"Name": "Sneha", "Event": "Hackathon", "Rating": 5},
    {"Name": "Karthik", "Event": "Dancing", "Rating": 5}
]


def run_streamlit_app():
    st = importlib.import_module("streamlit")
    pd = importlib.import_module("pandas")

    st.set_page_config(page_title="TechFest Analytics Dashboard", layout="wide")
    st.title("TechFest 2026 - Analytics Dashboard (Module 5)")
    df = pd.DataFrame(SAMPLE_ROWS)
    c1, c2 = st.columns(2)
    c1.metric("Total Participants", len(df))
    c2.metric("Average Rating", f"{df['Rating'].mean():.2f} / 5")
    st.bar_chart(df["Event"].value_counts())
    st.dataframe(df, use_container_width=True)


def run_matplotlib_summary():
    counts = Counter(r["Event"] for r in SAMPLE_ROWS)
    avg = sum(r["Rating"] for r in SAMPLE_ROWS) / len(SAMPLE_ROWS)
    print("=== Module 5 Lab 3: Analytics Dashboard ===")
    print(f"Participants: {len(SAMPLE_ROWS)} | Avg Rating: {avg:.2f}/5")

    try:
        plt = importlib.import_module("matplotlib.pyplot")
        plt.figure(figsize=(6, 4))
        plt.bar(list(counts.keys()), list(counts.values()), color="#4f46e5")
        plt.title("TechFest 2026 - Registrations by Event")
        plt.xlabel("Event")
        plt.ylabel("Participants")
        plt.tight_layout()
        out_img = os.path.join(os.path.dirname(__file__), "techfest_analytics.png")
        plt.savefig(out_img)
        plt.close()
        print("Saved analytics chart ->", out_img)
    except Exception as e:
        print("Chart generation skipped:", e)


if __name__ == '__main__':
    try:
        importlib.import_module("streamlit")
        importlib.import_module("pandas")
        run_streamlit_app()
    except ImportError:
        run_matplotlib_summary()
