"""
Module 4 - Lab Exercise 1:
Implement BFS, DFS, and A* algorithms in Python (TechFest Campus Navigation)
"""

from collections import deque
import heapq

CAMPUS_GRAPH = {
    'Main Gate': [('Registration Desk', 80), ('Parking Area', 50)],
    'Parking Area': [('Main Gate', 50), ('Food Court', 120)],
    'Registration Desk': [('Main Gate', 80), ('Hackathon Arena', 90), ('Seminar Hall', 110)],
    'Hackathon Arena': [('Registration Desk', 90), ('Robotics Lab', 60), ('Food Court', 100)],
    'Seminar Hall': [('Registration Desk', 110), ('Exhibition Grounds', 70)],
    'Robotics Lab': [('Hackathon Arena', 60), ('Incubation Center', 85)],
    'Exhibition Grounds': [('Seminar Hall', 70), ('Food Court', 90)],
    'Food Court': [('Parking Area', 120), ('Hackathon Arena', 100), ('Exhibition Grounds', 90), ('Incubation Center', 75)],
    'Incubation Center': [('Robotics Lab', 85), ('Food Court', 75)]
}

HEURISTIC = {
    'Main Gate': 280,
    'Parking Area': 230,
    'Registration Desk': 210,
    'Hackathon Arena': 130,
    'Seminar Hall': 190,
    'Robotics Lab': 80,
    'Exhibition Grounds': 140,
    'Food Court': 70,
    'Incubation Center': 0
}


def bfs(graph, start, goal):
    visited = {start}
    queue = deque([[start]])
    while queue:
        path = queue.popleft()
        node = path[-1]
        if node == goal:
            return path
        for neighbor, _ in graph.get(node, []):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(path + [neighbor])
    return None


def dfs(graph, start, goal):
    visited = set()
    stack = [[start]]
    while stack:
        path = stack.pop()
        node = path[-1]
        if node == goal:
            return path
        if node not in visited:
            visited.add(node)
            for neighbor, _ in reversed(graph.get(node, [])):
                if neighbor not in visited:
                    stack.append(path + [neighbor])
    return None


def a_star(graph, start, goal, heuristic):
    pq = [(heuristic[start], 0, start, [start])]
    best_g = {start: 0}
    while pq:
        _, g_cost, current, path = heapq.heappop(pq)
        if current == goal:
            return path, g_cost
        for neighbor, weight in graph.get(current, []):
            new_g = g_cost + weight
            if neighbor not in best_g or new_g < best_g[neighbor]:
                best_g[neighbor] = new_g
                f_score = new_g + heuristic.get(neighbor, 0)
                heapq.heappush(pq, (f_score, new_g, neighbor, path + [neighbor]))
    return None, float('inf')


if __name__ == '__main__':
    start, goal = 'Main Gate', 'Incubation Center'
    print("=== Module 4 Lab 1: BFS, DFS & A* Search ===")
    print("BFS Path :", " -> ".join(bfs(CAMPUS_GRAPH, start, goal)))
    print("DFS Path :", " -> ".join(dfs(CAMPUS_GRAPH, start, goal)))
    astar_path, dist = a_star(CAMPUS_GRAPH, start, goal, HEURISTIC)
    print(f"A* Path  : {' -> '.join(astar_path)} (Distance: {dist}m)")
