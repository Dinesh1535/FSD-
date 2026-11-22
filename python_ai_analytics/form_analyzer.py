"""
TechFest AI Form Analyzer
JNTUA Autonomous CSE - Unit IV Lab Exercise 2:
"Develop a Form Analyzer App – take user input → AI model predicts output (e.g., sentiment or rating)"
"""

import re
import math
import sys

class TechFestFormAnalyzer:
    def __init__(self):
        # Lexical sentiment dictionary with polarity weights
        self.lexicon = {
            'outstanding': 2.0, 'superb': 1.8, 'excellent': 1.6, 'exceptional': 1.7,
            'fantastic': 1.5, 'great': 1.2, 'awesome': 1.4, 'good': 0.8,
            'helpful': 0.9, 'inspiring': 1.1, 'innovative': 1.0, 'smooth': 0.7,
            'satisfying': 0.8, 'organized': 0.9, 'enjoyed': 0.9, 'best': 1.5,
            'bad': -1.2, 'poor': -1.5, 'terrible': -1.8, 'horrible': -2.0,
            'worst': -2.0, 'disappointed': -1.4, 'boring': -1.0, 'confusing': -0.9,
            'slow': -0.8, 'late': -0.7, 'crowded': -0.5, 'waste': -1.6,
            'fail': -1.3, 'frustrating': -1.2, 'hard': -0.4, 'difficult': -0.3
        }
        self.negations = {'not', "never", "no", "hardly", "barely", "scarcely", "without"}
        self.intensifiers = {'very': 1.4, 'extremely': 1.6, 'highly': 1.5, 'really': 1.3, 'super': 1.4}

    def clean_text(self, text):
        return re.findall(r"\b[a-zA-Z']+\b", text.lower())

    def analyze(self, comment_text):
        words = self.clean_text(comment_text)
        if not words:
            return {
                'sentiment': 'Neutral',
                'polarity_score': 0.0,
                'predicted_rating': 3.0,
                'confidence': 'Low (Empty or non-text input)'
            }

        total_score = 0.0
        match_count = 0
        i = 0

        while i < len(words):
            word = words[i]
            multiplier = 1.0

            # Check if previous word is an intensifier or negation
            if i > 0:
                prev_word = words[i - 1]
                if prev_word in self.negations:
                    multiplier *= -1.0
                elif prev_word in self.intensifiers:
                    multiplier *= self.intensifiers[prev_word]

            if word in self.lexicon:
                total_score += self.lexicon[word] * multiplier
                match_count += 1
            i += 1

        # Normalized Polarity between -1.0 and +1.0
        polarity = max(-1.0, min(1.0, total_score / (match_count if match_count > 0 else 1.0)))

        # Predict star rating (1.0 to 5.0) mapped from polarity
        # Polarity -1.0 -> 1 star, 0.0 -> 3 stars, +1.0 -> 5 stars
        predicted_rating = round(3.0 + (polarity * 2.0), 1)
        predicted_rating = max(1.0, min(5.0, predicted_rating))

        if polarity > 0.15:
            sentiment_label = 'Positive 😊'
        elif polarity < -0.15:
            sentiment_label = 'Constructive / Negative 🙁'
        else:
            sentiment_label = 'Neutral 😐'

        return {
            'text': comment_text,
            'sentiment': sentiment_label,
            'polarity_score': round(polarity, 2),
            'predicted_rating': predicted_rating,
            'sentiment_keywords_found': match_count
        }

if __name__ == '__main__':
    print("=" * 60)
    print(" TechFest 2026 - AI Form Analyzer (Unit IV Lab 2)")
    print("=" * 60)

    analyzer = TechFestFormAnalyzer()
    test_samples = [
        "The AI hackathon was exceptional and mentors were very helpful!",
        "Registration was smooth and the overall technical talks were good.",
        "The venue was extremely crowded and kits distribution was delayed.",
        "The robotics workshop was terrible and poorly organized.",
        "Attended the conference. It was average."
    ]

    for sample in test_samples:
        result = analyzer.analyze(sample)
        print(f"\nFeedback: \"{sample}\"")
        print(f"  ➔ Predicted Sentiment : {result['sentiment']}")
        print(f"  ➔ Polarity Score      : {result['polarity_score']}")
        print(f"  ➔ Predicted Rating    : {result['predicted_rating']} / 5.0 ★")

    print("\n" + "=" * 60)
    print("AI Form Analyzer successfully executed.")
