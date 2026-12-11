"""
Module 5 - Lab Exercise 1:
Connect Python to MongoDB (PyMongo) or Express REST API and analyze stored form data.
Includes automatic fallback so it runs cleanly even without pymongo or a live MongoDB server.
"""

import importlib
import json
import urllib.request
from collections import Counter

SAMPLE_DATA = [
    {"fullName": "Aarav Sharma", "event": "Hackathon", "rating": 5},
    {"fullName": "Priya Kulkarni", "event": "Robotics", "rating": 4},
    {"fullName": "Rohan Varma", "event": "Games", "rating": 4},
    {"fullName": "Sneha Reddy", "event": "Hackathon", "rating": 5},
    {"fullName": "Karthik Nair", "event": "Dancing", "rating": 5}
]


def fetch_records():
    # 1. Try PyMongo if installed and MongoDB is running
    try:
        pymongo = importlib.import_module("pymongo")
        client = pymongo.MongoClient("mongodb://127.0.0.1:27017/", serverSelectionTimeoutMS=1500)
        client.server_info()
        db = client["techfest2026"]
        docs = list(db["students"].find({}, {"_id": 0}))
        if docs:
            print("Fetched live records from MongoDB!")
            return docs
    except Exception:
        pass

    # 2. Try Module 2 Express REST API if running
    try:
        with urllib.request.urlopen("http://localhost:5000/api/students", timeout=1.5) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
            if payload.get("data"):
                print("Fetched live records from Express API!")
                return payload["data"]
    except Exception:
        pass

    # 3. Fallback sample dataset
    print("MongoDB/API offline -> using sample form dataset.")
    return SAMPLE_DATA


if __name__ == '__main__':
    print("=== Module 5 Lab 1: MongoDB Form Data Analysis ===")
    records = fetch_records()
    events = Counter(r.get("event", "Unknown") for r in records)
    print(f"Total Records: {len(records)}")
    print("Registrations by Event:")
    for ev, cnt in events.items():
        print(f"  - {ev:<12}: {cnt}")
