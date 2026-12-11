"""
Module 4 - Lab Exercise 3:
Train & test a Linear Regression Model on form-submitted data stored in MongoDB
"""

import math


class LinearRegressionOLS:
    def __init__(self):
        self.weights = []
        self.bias = 0.0

    def fit(self, X, y, epochs=1500, lr=0.002):
        n = len(X)
        m = len(X[0])
        self.weights = [0.0] * m
        self.bias = 0.0
        for _ in range(epochs):
            dw = [0.0] * m
            db = 0.0
            for i in range(n):
                pred = sum(X[i][j] * self.weights[j] for j in range(m)) + self.bias
                err = pred - y[i]
                for j in range(m):
                    dw[j] += (2 / n) * err * X[i][j]
                db += (2 / n) * err
            for j in range(m):
                self.weights[j] -= lr * dw[j]
            self.bias -= lr * db

    def predict(self, X):
        return [sum(row[j] * self.weights[j] for j in range(len(self.weights))) + self.bias for row in X]

    def r2_score(self, y_true, y_pred):
        mean_y = sum(y_true) / len(y_true)
        ss_tot = sum((y - mean_y) ** 2 for y in y_true)
        ss_res = sum((y_true[i] - y_pred[i]) ** 2 for i in range(len(y_true)))
        return round(1 - (ss_res / (ss_tot or 1)), 4)


if __name__ == '__main__':
    # Features: [TeamSize, HoursAttended, ProjectsDone] -> Target: Satisfaction (1-10)
    X = [[1, 6, 2], [2, 12, 4], [4, 24, 7], [3, 18, 5], [1, 4, 1], [4, 30, 8], [2, 14, 3], [3, 20, 6]]
    y = [4.5, 6.2, 9.4, 8.1, 4.0, 9.8, 6.5, 8.5]

    model = LinearRegressionOLS()
    model.fit(X, y)
    preds = model.predict(X)

    print("=== Module 4 Lab 3: Linear Regression on Form Data ===")
    print("Weights:", [round(w, 3) for w in model.weights], "| Bias:", round(model.bias, 3))
    print("R2 Score:", model.r2_score(y, preds))
    test_sample = [[3, 16, 5]]
    print("Predicted Score for [Team=3, Hours=16, Projects=5]:", round(model.predict(test_sample)[0], 2))
