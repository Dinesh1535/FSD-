"""
TechFest Interactive Analytics Dashboard
JNTUA Autonomous CSE - Unit V Lab Exercise 3:
"Create a Data Analytics Dashboard using Streamlit or Flask"
Run with: streamlit run app_streamlit.py
"""

try:
    import streamlit as st
    import pandas as pd
    import json
    import os

    st.set_page_config(page_title="TechFest Analytics Dashboard", page_icon="⚡", layout="wide")

    st.title("⚡ TechFest 2026 - Data Analytics Dashboard")
    st.caption("JNTUA Autonomous CSE • Unit V Form-to-Insight Dashboard")

    # Sample data
    data = [
        {"Participant": "Aarav Sharma", "Track": "AI & Machine Learning", "Dept": "CSE", "Rating": 5, "Sentiment": "Positive", "Year": "III"},
        {"Participant": "Priya Kulkarni", "Track": "Web3 & Full Stack", "Dept": "IT", "Rating": 4, "Sentiment": "Positive", "Year": "III"},
        {"Participant": "Rohan Varma", "Track": "Robotics & IoT", "Dept": "ECE", "Rating": 4, "Sentiment": "Neutral", "Year": "IV"},
        {"Participant": "Sneha Reddy", "Track": "AI & Machine Learning", "Dept": "AI&DS", "Rating": 5, "Sentiment": "Positive", "Year": "II"},
        {"Participant": "Karthik Nair", "Track": "Cyber Security", "Dept": "CSE", "Rating": 5, "Sentiment": "Positive", "Year": "IV"},
        {"Participant": "Vikram C", "Track": "Cloud & DevOps", "Dept": "CSE", "Rating": 3, "Sentiment": "Neutral", "Year": "III"},
        {"Participant": "Divya B", "Track": "AI & Machine Learning", "Dept": "CSE", "Rating": 4, "Sentiment": "Positive", "Year": "I"}
    ]

    df = pd.DataFrame(data)

    col1, col2, col3, col4 = st.columns(4)
    col1.metric("Total Registrations", len(df))
    col2.metric("Average Rating", f"{df['Rating'].mean():.1f} ★")
    col3.metric("Top Track", df['Track'].mode()[0])
    col4.metric("Positive Sentiment", f"{(df['Sentiment'] == 'Positive').mean() * 100:.0f}%")

    st.subheader("Event Track Participation")
    st.bar_chart(df['Track'].value_counts())

    st.subheader("Participant Records")
    st.dataframe(df, use_container_width=True)

except ImportError:
    print("Streamlit not installed in this environment. Run: pip install streamlit pandas")
