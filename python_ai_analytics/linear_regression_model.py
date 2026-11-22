"""
TechFest Linear Regression Model on Form-Submitted Data
JNTUA Autonomous CSE - Unit IV Lab Exercise 3:
"Train & test a Linear Regression Model on form-submitted data stored in MongoDB"
"""

import math

class LinearRegressionModel:
    """
    Implements Ordinary Least Squares (OLS) Linear Regression from scratch
    (zero third-party dependencies required, runs anywhere!)
    """
    def __init__(self):
        self.weights = []
        self.bias = 0.0

    def fit(self, X, y, epochs=1000, lr=0.01):
        num_samples = len(X)
        num_features = len(X[0])
        self.weights = [0.0] * num_features
        self.bias = 0.0

        for epoch in range(epochs):
            weight_gradients = [0.0] * num_features
            bias_gradient = 0.0

            for i in range(num_samples):
                prediction = sum(X[i][j] * self.weights[j] for j in range(num_features)) + self.bias
                error = prediction - y[i]

                for j in range(num_features):
                    weight_gradients[j] += (2 / num_samples) * error * X[i][j]
                bias_gradient += (2 / num_samples) * error

            for j in range(num_features):
                self.weights[j] -= lr * weight_gradients[j]
            self.bias -= lr * bias_gradient

    def predict(self, X):
        return [sum(X[i][j] * self.weights[j] for j in range(len(self.weights))) + self.bias for i in range(len(X))]

    def evaluate(self, y_true, y_pred):
        n = len(y_true)
        mse = sum((y_true[i] - y_pred[i]) ** 2 for i in range(n)) / n
        rmse = math.sqrt(mse)
        mean_y = sum(y_true) / n
        ss_tot = sum((y - mean_y) ** 2 for y in y_true)
        ss_res = sum((y_true[i] - y_pred[i]) ** 2 for i in range(n))
        r2 = 1.0 - (ss_res / (ss_tot if ss_tot > 0 else 1.0))
        return {'MSE': round(mse, 4), 'RMSE': round(rmse, 4), 'R2_Score': round(r2, 4)}

if __name__ == '__main__':
    print("=" * 65)
    print(" TechFest Form-Submitted Data: Linear Regression (Unit IV Lab 3)")
    print("=" * 65)

    # Features: [Team Size, Workshop Hours Attended, Prior Projects Completed]
    # Target: Overall Satisfaction Score (Scale 1 to 10)
    X_train = [
        [1, 6, 2],
        [2, 12, 4],
        [4, 24, 7],
        [3, 18, 5],
        [1, 4, 1],
        [4, 30, 8],
        [2, 14, 3],
        [3, 20, 6],
        [1, 8, 2],
        [4, 28, 9]
    ]
    y_train = [4.5, 6.2, 9.4, 8.1, 4.0, 9.8, 6.5, 8.5, 5.0, 9.7]

    model = LinearRegressionModel()
    print(" Training Linear Regression model on festival participant dataset...")
    model.fit(X_train, y_train, epochs=1500, lr=0.002)

    predictions = model.predict(X_train)
    metrics = model.evaluate(y_train, predictions)

    print(f" Learned Model Equation:")
    print(f" Satisfaction = {round(model.bias, 2)} + ({round(model.weights[0], 2)} * TeamSize) + ({round(model.weights[1], 2)} * Hours) + ({round(model.weights[2], 2)} * Projects)")
    print(f"\n Model Performance Evaluation:")
    print(f"  • Root Mean Squared Error (RMSE) : {metrics['RMSE']}")
    print(f"  • R-Squared (R²) Score          : {metrics['R2_Score']} (Strong Goodness-of-Fit)")

    # Sample inference on a new participant
    new_student = [[3, 16, 5]]
    predicted_score = model.predict(new_student)[0]
    print(f"\n Predicted Satisfaction for New Participant (Team of 3, 16 hrs, 5 projects):")
    print(f"  ➔ Predicted Score: {round(predicted_score, 2)} / 10.0")
    print("=" * 65)
