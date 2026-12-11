"""
Module 4 - Lab Exercise 4:
AI Chatbot to assist or auto-fill form data (supports OpenAI API if configured, with offline fallback)
"""

import json
import os


def ai_autofill_assistant(prompt_text):
    api_key = os.environ.get("OPENAI_API_KEY")
    if api_key:
        try:
            import urllib.request
            req = urllib.request.Request(
                "https://api.openai.com/v1/chat/completions",
                data=json.dumps({
                    "model": "gpt-4o-mini",
                    "messages": [
                        {"role": "system", "content": "Extract JSON form fields: fullName, email, event (Hackathon/Robotics/Games/Dancing)."},
                        {"role": "user", "content": prompt_text}
                    ]
                }).encode("utf-8"),
                headers={"Content-Type": "application/json", "Authorization": f"Bearer {api_key}"}
            )
            with urllib.request.urlopen(req, timeout=10) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return data["choices"][0]["message"]["content"]
        except Exception as e:
            print("OpenAI fallback triggered:", e)

    # Offline smart rule-based assistant for auto-filling registration form
    text = prompt_text.lower()
    event = "Hackathon"
    if "robot" in text:
        event = "Robotics"
    elif "game" in text or "bgmi" in text:
        event = "Games"
    elif "danc" in text:
        event = "Dancing"

    return json.dumps({
        "fullName": "Aarav Sharma",
        "rollNo": "23001A0501",
        "email": "aarav.sharma@jntua.edu",
        "college": "JNTUA College of Engineering",
        "event": event,
        "assistantNote": f"Recommended '{event}' track based on your prompt."
    }, indent=2)


if __name__ == '__main__':
    print("=== Module 4 Lab 4: AI Chatbot Form Auto-Fill Assistant ===")
    user_prompt = "I love building autonomous bots and Arduino circuits. Fill my TechFest form!"
    print("User Prompt:", user_prompt)
    print("Auto-Filled Form JSON:\n" + ai_autofill_assistant(user_prompt))
