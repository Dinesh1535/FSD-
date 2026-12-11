"""
Module 4 - Lab Exercise 2:
Develop a Form Analyzer App - take user input -> AI model predicts output (sentiment & rating)
"""

import re


class FormAnalyzer:
    def __init__(self):
        self.lexicon = {
            'excellent': 1.8, 'awesome': 1.5, 'great': 1.3, 'good': 0.9,
            'helpful': 1.0, 'smooth': 0.8, 'best': 1.5, 'organized': 1.0,
            'bad': -1.2, 'poor': -1.5, 'terrible': -1.8, 'worst': -2.0,
            'crowded': -0.7, 'delayed': -0.9, 'confusing': -1.0, 'slow': -0.8
        }
        self.negations = {'not', 'never', 'no'}

    def predict(self, text):
        words = re.findall(r"\b[a-zA-Z]+\b", text.lower())
        if not words:
            return {'sentiment': 'Neutral', 'polarity': 0.0, 'predicted_rating': 3.0}

        score = 0.0
        hits = 0
        for i, w in enumerate(words):
            if w in self.lexicon:
                mult = -1.0 if (i > 0 and words[i - 1] in self.negations) else 1.0
                score += self.lexicon[w] * mult
                hits += 1

        polarity = max(-1.0, min(1.0, score / (hits or 1)))
        rating = round(max(1.0, min(5.0, 3.0 + polarity * 2.0)), 1)
        label = 'Positive' if polarity > 0.15 else ('Negative' if polarity < -0.15 else 'Neutral')
        return {'sentiment': label, 'polarity': round(polarity, 2), 'predicted_rating': rating}


if __name__ == '__main__':
    analyzer = FormAnalyzer()
    samples = [
        "The Hackathon was awesome and mentors were very helpful!",
        "The venue was crowded and registration was delayed.",
        "It was an okay event."
    ]
    print("=== Module 4 Lab 2: AI Form Analyzer ===")
    for s in samples:
        res = analyzer.predict(s)
        print(f"Input: '{s}'\n  -> Sentiment: {res['sentiment']} | Predicted Rating: {res['predicted_rating']}/5.0")
