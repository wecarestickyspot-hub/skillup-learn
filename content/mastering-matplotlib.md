---
title: Mastering Matplotlib for Data Visualization
excerpt: Python me charts aur graphs kaise banayein? Step-by-step guide with code examples.
category: Data Science
date: July 21, 2026
---

# Introduction to Matplotlib

Data Science me data ko visualize karna bahut zaroori hai. Matplotlib Python ki sabse powerful library hai jo graphs aur charts banane me kaam aati hai.

## 1. Line Chart Kaise Banayein?

Chaliye ek simple example dekhte hain jahan hum x aur y axis par data plot karenge:

```python
import matplotlib.pyplot as plt

x = [1, 2, 3, 4]
y = [10, 20, 25, 30]

plt.plot(x, y)
plt.title("Simple Line Chart")
plt.xlabel("X-Axis")
plt.ylabel("Y-Axis")
plt.show()